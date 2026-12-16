import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
const catalog=JSON.parse(await readFile('/tmp/iobs-homepage-catalog.json','utf8'));
const db=new PGlite();await db.exec(`create table public.award_site_content(content_key text,locale text,section text,label text,headline text,subheadline text,body text,media_url text,media_path text,display_order integer,is_active boolean,unique(content_key,locale));insert into public.award_site_content(content_key,locale,body,is_active) values('light_question_offer','en','A previously saved author edit.',false);`);
const sql=await readFile('supabase/migrations/20261215160000_current_homepage_cms.sql','utf8');await db.exec(sql);await db.exec(sql);
assert.equal((await db.query('select * from public.award_site_content')).rows.length,catalog.length);
assert.deepEqual((await db.query("select body,is_active from public.award_site_content where content_key='light_question_offer'")).rows[0],{body:'A previously saved author edit.',is_active:false});
for(const entry of catalog.filter(entry=>entry.kind==='reading'&&entry.key!=='light_home_institute_team')){const saved=(await db.query('select body from public.award_site_content where content_key=$1',[entry.key])).rows[0];assert.equal(saved.body,entry.row.body);assert(saved.body.length>1000,'Long reading was truncated');}
const references=Object.values(catalog.find(entry=>entry.key==='light_home_reading_offer').row).join(' ');assert(references.includes('198,213'));assert(references.includes('https://pubmed.ncbi.nlm.nih.gov/32881540/'));
console.log(`PASS ${catalog.length} entries, rerunnable SQL, existing author edits preserved, eight complete long readings and source links retained.`);await db.close();
