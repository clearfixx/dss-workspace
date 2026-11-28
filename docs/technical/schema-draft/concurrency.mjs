import assert from 'node:assert/strict';
import { randomUUID as id } from 'node:crypto';
import pg from 'pg';

const url = process.env.DATABASE_URL;
assert.equal(url, 'postgresql://schema_test:schema_test_local@127.0.0.1:55433/schema_test', 'Disposable database only');
const pool = new pg.Pool({connectionString:url, max:6, connectionTimeoutMillis:5000, options:'-c statement_timeout=10000 -c lock_timeout=8000'});
const q = (sql, args=[]) => pool.query(sql,args);
const insert = async (table, columns, values) => {
  const key=id();
  await q('INSERT INTO '+table+' (id,'+columns.join(',')+') VALUES ('+Array.from({length:values.length+1},(_,i)=>'$'+(i+1)).join(',')+')',[key,...values]);
  return key;
};
async function tx(fn) {
  const c=await pool.connect();
  try { await c.query('BEGIN'); const v=await fn(c); await c.query('COMMIT'); return v; }
  catch(e) { await c.query('ROLLBACK'); throw e; }
  finally { c.release(); }
}
async function race(fn) {
  let ready=0, release;
  const gate=new Promise(resolve=>{release=resolve});
  return Promise.allSettled([0,1].map(i=>tx(async c=>{
    if (++ready===2) release();
    await gate;
    return fn(c,i);
  })));
}
function oneWinner(results) {
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
  assert.equal(results.find(x=>x.status==='rejected').reason.code,'23505');
}
async function test(name,fn) { await fn(); console.log('PASS '+name); }
try {
 const u=await insert('"user"',['email','password_hash'],[id()+'@example.invalid','fixture']);
 const v=await insert('"user"',['email','password_hash'],[id()+'@example.invalid','fixture']);
 const t=await insert('team',['name'],['A']);
 const t2=await insert('team',['name'],['B']);
 const m=await insert('membership',['team_id','user_id'],[t,u]);
 const n=await insert('membership',['team_id','user_id'],[t,v]);
 const foreign=await insert('membership',['team_id','user_id','role'],[t2,u,'OWNER']);
 const p=await insert('project',['team_id','name'],[t,'A']);
 const p2=await insert('project',['team_id','name'],[t2,'B']);
 const s=await insert('status',['project_id','name','position'],[p,'Open',0]);
 const s2=await insert('status',['project_id','name','position'],[p2,'Open',0]);
 const k=await insert('task',['team_id','project_id','status_id','author_id','title','position','updated_at'],[t,p,s,m,'Task',0,new Date()]);
 const k2=await insert('task',['team_id','project_id','status_id','author_id','title','position','updated_at'],[t2,p2,s2,foreign,'Task',0,new Date()]);
 await test('DB-01 global active timer race',async()=>{
  oneWinner(await race((c,i)=>c.query('INSERT INTO time_entry(id,user_id,task_id) VALUES($1,$2,$3)',[id(),u,[k,k2][i]])));
  assert.equal((await q('SELECT count(*)::int AS n FROM time_entry WHERE user_id=$1 AND ended_at IS NULL',[u])).rows[0].n,1);
 });
 await test('DB-02 owner uniqueness race',async()=>{
  oneWinner(await race((c,i)=>c.query("UPDATE membership SET role='OWNER' WHERE id=$1",[[m,n][i]])));
  assert.equal((await q("SELECT count(*)::int AS n FROM membership WHERE team_id=$1 AND role='OWNER' AND ended_at IS NULL",[t])).rows[0].n,1);
 });
 const invite=await insert('invitation',['team_id','creator_id','token_hash','expires_at'],[t,m,id(),new Date(Date.now()+3600000)]);
 await test('DB-03 conditional invitation consumption race',async()=>{
  const results=await race(c=>c.query('UPDATE invitation SET consumed_at=now() WHERE id=$1 AND consumed_at IS NULL AND revoked_at IS NULL AND expires_at>now() RETURNING id',[invite]));
  assert.ok(results.every(x=>x.status==='fulfilled'));
  assert.deepEqual(results.map(x=>x.value.rowCount).sort(),[0,1]);
 });
 await test('DB-04 cross-team grant and assignment rejected',async()=>{
  await assert.rejects(insert('project_user_grant',['team_id','project_id','membership_id','role'],[t,p,foreign,'VIEWER']),{code:'23503'});
  await assert.rejects(q('UPDATE task SET assignee_id=$1 WHERE id=$2',[foreign,k]),{code:'23503'});
 });
 await test('DB-05 foreign project status rejected',()=>assert.rejects(q('UPDATE task SET status_id=$1 WHERE id=$2',[s2,k]),{code:'23503'}));
 const conv=await insert('conversation',['team_id','kind'],[t,'TEAM']);
 const other=await insert('conversation',['team_id','kind','project_id'],[t,'PROJECT',p]);
 await test('DB-06 transactional message sequence race',async()=>{
  const results=await race(async c=>{
   const seq=(await c.query('UPDATE conversation SET next_sequence=next_sequence+1 WHERE id=$1 RETURNING next_sequence',[conv])).rows[0].next_sequence;
   await c.query('INSERT INTO message(id,team_id,conversation_id,author_id,sequence,body) VALUES($1,$2,$3,$4,$5,$6)',[id(),t,conv,m,seq,'fixture']);
  });
  assert.ok(results.every(x=>x.status==='fulfilled'),JSON.stringify(results));
  assert.deepEqual((await q('SELECT sequence FROM message WHERE conversation_id=$1 ORDER BY sequence',[conv])).rows.map(x=>x.sequence),['1','2']);
 });
 await test('DB-07 cursor references existing message in same conversation',()=>assert.rejects(q('INSERT INTO read_cursor(team_id,conversation_id,membership_id,last_sequence) VALUES($1,$2,$3,1)',[t,other,m]),{code:'23503'}));
 const comment=await insert('comment',['team_id','task_id','author_id','body','updated_at'],[t,k,m,'fixture',new Date()]);
 await test('DB-08 multiple attachment parents rejected',()=>assert.rejects(insert('attachment',['team_id','uploader_id','task_id','comment_id','storage_key','original_name','mime_type','size_bytes'],[t,m,k,comment,id(),'a.txt','text/plain',1]),{code:'23514'}));
 await test('DB-09 transaction rollback',async()=>{
  const key=id();
  await assert.rejects(tx(async c=>{
   await c.query('INSERT INTO team(id,name) VALUES($1,$2)',[key,'rollback']);
   await c.query('INSERT INTO membership(id,team_id,user_id) VALUES($1,$2,$3)',[id(),key,id()]);
  }),{code:'23503'});
  assert.equal((await q('SELECT id FROM team WHERE id=$1',[key])).rowCount,0);
 });
 console.log('PASS: DB-01 through DB-09');
} finally { await pool.end(); }
