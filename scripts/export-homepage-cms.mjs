import {createServer} from 'vite';
import {writeFile} from 'node:fs/promises';
const server=await createServer({cacheDir:'/tmp/iobs-homepage-cms-export-cache',optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true},appType:'custom'});
try{
 const {homepageEntries}=await server.ssrLoadModule('/src/content/homepageSchema.ts');
 const rows=homepageEntries.map(entry=>entry.row);
 const json=JSON.stringify(rows,null,2);if(json.includes('$iobs_home$'))throw new Error('SQL delimiter appears in copy');
 const sql=`-- Run manually in the Supabase SQL Editor. Existing edits are never overwritten.\nbegin;\ninsert into public.award_site_content(content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active)\nselect content_key,locale,section,label,headline,subheadline,body,media_url,media_path,display_order,is_active\nfrom jsonb_to_recordset($iobs_home$${json}$iobs_home$::jsonb) as content(\ncontent_key text,locale text,section text,label text,headline text,subheadline text,body text,media_url text,media_path text,display_order integer,is_active boolean)\non conflict(content_key,locale) do nothing;\ncommit;\n\n-- Read-only verification: expect ${rows.length} current homepage entries.\nselect count(*) as current_homepage_entries from public.award_site_content where locale='en' and content_key in (${rows.map(row=>`'${row.content_key}'`).join(',')});\nselect content_key,length(coalesce(body,'')) as text_characters,is_active from public.award_site_content where locale='en' and content_key in ('light_home_institute_introduction','light_home_institute_approach','light_home_institute_invitation','light_home_reading_offer','light_home_reading_create','light_home_reading_echo','light_home_reading_momentum','light_home_reading_legacy') order by content_key;\n`;
 await writeFile('supabase/migrations/20261215160000_current_homepage_cms.sql',sql);
 await writeFile('/tmp/iobs-homepage-catalog.json',JSON.stringify(homepageEntries,null,2));
 console.log(`Exported ${rows.length} homepage entries with complete long copy. No database changes applied.`);
}finally{await server.close();}
