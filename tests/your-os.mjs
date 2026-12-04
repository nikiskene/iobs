import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const db=new PGlite();
const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002',id='10000000-0000-4000-8000-000000000001';
await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);create table profiles(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema public,auth to anon,authenticated,service_role;insert into auth.users values('${a}'),('${b}');insert into profiles values('${a}'),('${b}');`);
await db.exec(await readFile('supabase/migrations/20261204120000_your_os.sql','utf8'));
const answers=JSON.stringify({subject:'individual',activity:'service',doing:'Lead learning journeys',special:'Making connections',proud:'Helped a visitor change careers'});
async function role(name,user=''){await db.exec(`reset role;set role ${name};select set_config('request.jwt.claim.sub','${user}',false);`);}
const save=`select save_your_os_identity('${id}','${answers}','I want to be known as the person who opens new possibilities.','known_for')`;
await role('anon');await assert.rejects(db.exec(save),/permission denied/);await assert.rejects(db.exec('select * from your_os_identities'),/permission denied/);
await role('authenticated',a);await db.exec(save);await db.exec(save);assert.equal((await db.query('select * from your_os_identities')).rows.length,1);
await assert.rejects(db.exec("update your_os_identities set statement='Bypassed permissions'"),/permission denied/);
await assert.rejects(db.exec('select * from your_os_requests'),/permission denied/);
await assert.rejects(db.exec(`select reserve_your_os_request('${id}','${'a'.repeat(64)}','${'b'.repeat(64)}',true)`),/permission denied/);
await role('authenticated',b);assert.equal((await db.query('select * from your_os_identities')).rows.length,0);await assert.rejects(db.exec(save),/Identity unavailable/);
await role('service_role');
async function reserve(n,scope='a'.repeat(64),input='b'.repeat(64),authenticated=false){return (await db.query(`select reserve_your_os_request($1,$2,$3,$4) as r`,[`20000000-0000-4000-8000-${String(n).padStart(12,'0')}`,scope,input,authenticated])).rows[0].r;}
assert.equal((await reserve(1)).status,'reserved');assert.equal((await reserve(1)).status,'pending');assert.equal((await reserve(1,'c'.repeat(64))).status,'conflict');
assert.equal((await reserve(2)).status,'reserved');assert.equal((await reserve(3)).status,'reserved');assert.equal((await reserve(4)).status,'limited');
await db.exec(`update your_os_requests set state='complete',result='{"suggestions":[]}' where id='20000000-0000-4000-8000-000000000001'`);
assert.equal((await reserve(5)).status,'complete');assert.equal((await reserve(6,'c'.repeat(64))).status,'reserved');
for(let i=10;i<20;i++)assert.equal((await reserve(i,'d'.repeat(64),'e'.repeat(64),true)).status,'reserved');
assert.equal((await reserve(20,'d'.repeat(64),'e'.repeat(64),true)).status,'limited');
await db.exec(`update your_os_requests set created_at=now()-interval '26 hours'`);assert.equal((await reserve(30)).status,'reserved');assert.equal((await db.query('select count(*) as n from your_os_requests')).rows[0].n,1);
// Concurrent reservation paths are serialized inside the function; a hard global cap is authoritative even if a network identifier is spoofed.
await db.exec(`insert into your_os_requests(id,scope_hash,input_hash,authenticated) select gen_random_uuid(),repeat('f',64),repeat('1',64),false from generate_series(1,249)`);
assert.equal((await reserve(31,'2'.repeat(64))).status,'limited');
await db.close();console.log('YourOS: owner privacy, idempotent saves, private cache, replay safety, daily quotas and cleanup passed.');
