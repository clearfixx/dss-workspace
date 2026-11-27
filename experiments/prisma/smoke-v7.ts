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
} finally {await db.$disconnect();}
