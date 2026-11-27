import assert from "node:assert/strict";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/v7/client";
const db = new PrismaClient({adapter:new PrismaPg({connectionString:process.env.DATABASE_URL!})});
try {
 await db.user.create({data:{id:1,email:"owner@example.test"}});
 await db.team.create({data:{id:1,memberships:{create:{userId:1,role:"OWNER"}}}});
 assert.equal(await db.membership.count(),1);
 await db.project.create({data:{id:1,teamId:1,statuses:{create:{id:1,name:"Todo"}}}});
 assert.equal(await db.status.count(),1);
 await db.task.create({data:{id:1,projectId:1,position:0}});
 await Promise.all(Array.from({length:10},()=>db.task.update({where:{id:1},data:{counter:{increment:1}}})));
 assert.equal((await db.task.findUniqueOrThrow({where:{id:1}})).counter,10);
 const starts=await Promise.allSettled(Array.from({length:2},()=>db.timer.create({data:{userId:1,startedAt:new Date()}})));
 assert.equal(starts.filter(x=>x.status==="fulfilled").length,1);
 assert.equal(await db.timer.count(),1);
 console.log("PASS v7 initial integration scenarios");
 await db.user.create({data:{id:2,email:"other@example.test"}});
 await assert.rejects(db.$transaction(async tx=>{await tx.team.create({data:{id:99}});throw new Error("rollback-probe");}),/rollback-probe/);
 assert.equal(await db.team.count({where:{id:99}}),0);
 await db.task.create({data:{id:2,projectId:1,position:1}});
 await db.$transaction(async tx=>{await tx.task.update({where:{id:1},data:{position:1}});await tx.task.update({where:{id:2},data:{position:0}});});
 assert.equal((await db.task.findUniqueOrThrow({where:{id:2}})).position,0);
 assert.equal(await db.task.count({where:{project:{team:{memberships:{some:{userId:2}}}}}}),0);
 const expiresAt=new Date(Date.now()+60000);
 await db.session.create({data:{id:1,userId:1,tokenHash:"test-hash",expiresAt}});
 assert.equal(await db.session.count({where:{tokenHash:"test-hash",revokedAt:null,expiresAt:{gt:new Date()}}}),1);
 await db.session.update({where:{id:1},data:{revokedAt:new Date()}});
 assert.equal(await db.session.count({where:{tokenHash:"test-hash",revokedAt:null}}),0);
 console.log("PASS v7 rollback, reorder, team isolation, session revocation");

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
    await db.session.create({data:{id:2,userId:1,tokenHash:"expired",expiresAt:new Date(0)}});
    assert.equal(await db.session.count({where:{tokenHash:"expired",expiresAt:{gt:new Date()},revokedAt:null}}),0);
    await assert.rejects(db.session.create({data:{id:3,userId:1,tokenHash:"expired",expiresAt:new Date()}}));
  });
  await probe("positive-and-negative-team-access",async()=>{
    for(const userId of [1,2]) assert.equal(await db.task.count({where:{project:{team:{memberships:{some:{userId}}}}}}),userId===1?2:0);
  });
  await bench("read-task",()=>db.task.findMany({where:{id:1}}));
  await bench("update-task",()=>db.task.update({where:{id:1},data:{position:1}}));
  await bench("two-write-transaction",()=>db.$transaction(async tx=>{await tx.task.update({where:{id:1},data:{position:1}});await tx.task.update({where:{id:2},data:{position:0}});}));

} finally {await db.$disconnect();}
