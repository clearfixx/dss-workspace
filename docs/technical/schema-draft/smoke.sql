-- Run inside a transaction; all fixtures rolled back by explicit cleanup below.
DO $$
DECLARE
 u uuid := gen_random_uuid();
 t uuid := gen_random_uuid();
 m uuid := gen_random_uuid();
 p uuid := gen_random_uuid();
 s uuid := gen_random_uuid();
 k uuid := gen_random_uuid();
BEGIN
 INSERT INTO "user"(id,email,password_hash) VALUES(u,'schema-smoke@example.invalid','fixture');
 INSERT INTO team(id,name) VALUES(t,'Smoke');
 INSERT INTO membership(id,team_id,user_id,role) VALUES(m,t,u,'OWNER');
 INSERT INTO project(id,team_id,name) VALUES(p,t,'Smoke');
 INSERT INTO status(id,project_id,name,position) VALUES(s,p,'Open',0);
 INSERT INTO task(id,team_id,project_id,status_id,author_id,title,position,updated_at)
 VALUES(k,t,p,s,m,'Smoke',0,now());
 INSERT INTO time_entry(id,user_id,task_id) VALUES(gen_random_uuid(),u,k);
 BEGIN
  INSERT INTO time_entry(id,user_id,task_id) VALUES(gen_random_uuid(),u,k);
  RAISE EXCEPTION 'duplicate active timer accepted';
 EXCEPTION WHEN unique_violation THEN NULL;
 END;
 BEGIN
  UPDATE task SET due_date=current_date,due_at=now() WHERE id=k;
  RAISE EXCEPTION 'dual deadline accepted';
 EXCEPTION WHEN check_violation THEN NULL;
 END;
 BEGIN
  INSERT INTO attachment(id,team_id,uploader_id,storage_key,original_name,mime_type,size_bytes)
  VALUES(gen_random_uuid(),t,m,gen_random_uuid(),'fixture.txt','text/plain',1);
  RAISE EXCEPTION 'parentless attachment accepted';
 EXCEPTION WHEN check_violation THEN NULL;
 END;
 DELETE FROM time_entry WHERE task_id=k;
 DELETE FROM task WHERE id=k;
 DELETE FROM status WHERE id=s;
 DELETE FROM project WHERE id=p;
 DELETE FROM membership WHERE id=m;
 DELETE FROM team WHERE id=t;
 DELETE FROM "user" WHERE id=u;
 RAISE NOTICE 'PASS: timer uniqueness, exclusive deadline, attachment parent';
END $$;
