import assert from "node:assert/strict";
import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./generated/v8/contract.d";
import contractJson from "./generated/v8/contract.json" with {type:"json"};
const contract = contractFromJson<Contract>(contractJson);
const db = postgres({url:process.env.DATABASE_URL!,contract});
try {
  const orm = db.orm.public;
  await orm.User.create({id:1,email:"owner@example.test"});
  const users = await orm.User.all();
  assert.equal(users.length,1);
  assert.equal(users[0].email,"owner@example.test");
  console.log("PASS v8 initial create/read smoke");
  await orm.User.create({id:2,email:"other@example.test"});
  await db.transaction(async tx=>{
    await tx.orm.public.Team.create({id:1});
    await tx.orm.public.Membership.create({userId:1,teamId:1,role:"OWNER"});
  });
  assert.equal((await orm.Membership.where({teamId:1}).all()).length,1);
  console.log("PASS v8 team transaction");
  await db.transaction(async tx=>{
    await tx.orm.public.Project.create({id:1,teamId:1});
    await tx.orm.public.Status.create({id:1,projectId:1,name:"Todo"});
  });
  assert.equal((await orm.Status.where({projectId:1}).all()).length,1);
  console.log("PASS v8 project transaction");
  await assert.rejects(db.transaction(async tx=>{await tx.orm.public.Team.create({id:99});throw new Error("rollback-probe");}),/rollback-probe/);
  assert.equal((await orm.Team.where({id:99}).all()).length,0);
  console.log("PASS v8 rollback");
  await orm.Task.create({id:1,projectId:1,position:0});
  await orm.Task.create({id:2,projectId:1,position:1});
  await db.transaction(async tx=>{
    await tx.orm.public.Task.where({id:1}).update({position:1});
    await tx.orm.public.Task.where({id:2}).update({position:0});
  });
  assert.equal((await orm.Task.where({id:2}).all())[0].position,0);
  console.log("PASS v8 reorder");
  const starts=await Promise.allSettled(Array.from({length:2},()=>orm.Timer.create({userId:1,startedAt:new Date()})));
  assert.equal(starts.filter(x=>x.status==="fulfilled").length,1);
  assert.equal((await orm.Timer.where({userId:1}).all()).length,1);
  console.log("PASS v8 concurrent timer");
  const expiresAt=new Date(Date.now()+60000);
  await orm.Session.create({id:1,userId:1,tokenHash:"test-hash",expiresAt});
  assert.equal((await orm.Session.where({tokenHash:"test-hash",revokedAt:null}).all()).length,1);
  await orm.Session.where({id:1}).update({revokedAt:new Date()});
  assert.equal((await orm.Session.where({tokenHash:"test-hash",revokedAt:null}).all()).length,0);
  console.log("PASS v8 session revocation");

  async function probe(name:string, fn:()=>Promise<void>) {
    try { await fn(); console.log("EXP03 PASS "+name); }
    catch(e) { console.log("EXP03 FAIL "+name+" "+String(e)); process.exitCode=1; }
  }
  async function bench(name:string, fn:()=>Promise<unknown>) {
    for(let i=0;i<20;i++) await fn();
    const samples:number[]=[];
    for(let round=0;round<3;round++) for(let i=0;i<100;i++){
      const start=performance.now(); await fn(); samples.push(performance.now()-start);
    }
    samples.sort((a,b)=>a-b);
    console.log("BENCH "+JSON.stringify({name,n:samples.length,p50:samples[149],p95:samples[284],opsPerSecond:1000*samples.length/samples.reduce((a,b)=>a+b,0)}));
  }

  await probe("session-expiry-and-uniqueness",async()=>{
    await orm.Session.create({id:2,userId:1,tokenHash:"expired",expiresAt:new Date(0)});
    const rows=await orm.Session.where({tokenHash:"expired",revokedAt:null}).all();
    assert.equal(rows.filter(x=>new Date(x.expiresAt).getTime()>Date.now()).length,0);
    await assert.rejects(orm.Session.create({id:3,userId:1,tokenHash:"expired",expiresAt:new Date()}));
  });
  await probe("positive-and-negative-team-access-multi-query",async()=>{
    for(const userId of [1,2]){
      const memberships=await orm.Membership.where({userId}).all();
      let count=0;
      for(const m of memberships) for(const p of await orm.Project.where({teamId:m.teamId}).all()) count+=(await orm.Task.where({projectId:p.id}).all()).length;
      assert.equal(count,userId===1?2:0);
    }
  });
  await probe("atomic-increment-native-candidate",async()=>{
    await Promise.all(Array.from({length:10},()=>orm.Task.where({id:1}).update({counter:{increment:1}})));
    assert.equal((await orm.Task.where({id:1}).all())[0].counter,10);
  });
  await bench("read-task",()=>orm.Task.where({id:1}).all());
  await bench("update-task",()=>orm.Task.where({id:1}).update({position:1}));
  await bench("two-write-transaction",()=>db.transaction(async tx=>{await tx.orm.public.Task.where({id:1}).update({position:1});await tx.orm.public.Task.where({id:2}).update({position:0});}));

} finally {
  await db.close();
}
