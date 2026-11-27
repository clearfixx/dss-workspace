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
} finally {
  await db.close();
}
