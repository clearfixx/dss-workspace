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

} finally {await db.$disconnect();}
