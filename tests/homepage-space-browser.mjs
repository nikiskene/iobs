import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.IOBS_TEST_URL||'http://127.0.0.1:5187',uid='00000000-0000-4000-8000-000000000001';
const browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:1000}});const records=new Map();let reject=false,hidden=false,nominationMode='acknowledgement';
const image='https://example.com/photo.png';const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
const acks=['a','b'].map(id=>({id,company_name:`Company ${id}`,image_url:image,preview:'Preview',description:'Story',is_visible:true,ray:'organizations',principles:{},created_at:'2026-12-01'}));
const chapters=['a','b'].map(id=>({id,name:`Chapter ${id}`,city:`City ${id}`,country:'Austria',continent:'Europe',latitude:48,longitude:16,status:'active',hero_image_url:image,headline:'Headline',description:'Story',email:'',head_member_id:null}));
const voices=['a','b'].map(id=>({id,owner_id:uid,speaker_name:`Speaker ${id}`,movie_name:'movie.mp4',state:'approved',consent_kind:'admin',created_at:'2026-12-01',show_frame:true,movie_path:`${id}/movie.mp4`,thumbnail_path:`${id}/thumbnail.jpg`}));
await context.addInitScript(uid=>{localStorage.setItem('iobs-cookie-consent',JSON.stringify({version:1,analytics:false,savedAt:Date.now()}));localStorage.setItem('sb-bunfdlazirfheomhvjdz-auth-token',JSON.stringify({access_token:'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEifQ.fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:uid,email:'fixture@example.com',aud:'authenticated',role:'authenticated'}}));},uid);
await context.route('https://example.com/**',r=>r.fulfill({status:200,contentType:'image/png',body:pixel}));
await context.route('**/*.supabase.co/**',async route=>{const req=route.request(),url=new URL(req.url()),path=url.pathname;let data=[];
 if(path.includes('/storage/')){if(path.includes('/object/sign/')){const paths=req.postDataJSON()?.paths;return route.fulfill({status:200,json:paths?paths.map(path=>({path,signedURL:'/object/sign/voice-videos/'+path+'?token=fixture'})):{signedURL:'/object/sign/voice-videos/thumbnail.jpg?token=fixture'}});}return route.fulfill({status:200,contentType:'image/png',body:pixel});}
 if(path.endsWith('/homepage_sections'))data=[{id:'founding',media_url:image,subheadline:'founding'},{id:'other',media_url:image,subheadline:'principal'}];
 if(path.endsWith('/profiles'))data={id:uid,full_name:'Editor',is_active:true,role:'admin',is_team_member:true};
 if(path.endsWith('/nomination_settings'))data={mode:nominationMode};
 if(path.endsWith('/award_site_content')){if(req.method()==='POST'){if(reject){reject=false;return route.fulfill({status:400,json:{message:'Save refused'}});}const body=req.postDataJSON();for(const row of Array.isArray(body)?body:[body])records.set(row.content_key,row);data=Array.isArray(body)?body:body;}else data=[...records.values()];}
 if(path.endsWith('/acknowledgement_nominations'))data=acks;
 if(path.endsWith('/list_acknowledgements_preview'))data=hidden?[]:acks;
 if(path.endsWith('/my_managed_chapters'))data=chapters;
 if(path.endsWith('/chapters'))data=url.searchParams.has('id')?chapters.filter(c=>c.id===url.searchParams.get('id').replace('eq.','')):chapters;
 if(path.endsWith('/web_voices'))data=voices;
 if(path.endsWith('/list_public_web_voices'))data=hidden?[]:voices;
 await route.fulfill({status:200,json:data});
});

const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
 await p.goto(base);await p.locator('#institute').waitFor();await p.getByRole('button',{name:'Open account menu for Editor'}).waitFor();
 const nav=p.getByRole('navigation',{name:'Explore the Institute'});assert.equal(await nav.locator('a').count(),7);assert.deepEqual(await nav.locator('a').evaluateAll(xs=>xs.map(el=>el.getAttribute('href'))),['#institute','#principles','#chapters','#voices','#youros','/acknowledgement','/beau']);assert.equal(await p.locator('#beau,#profile').count(),0);
 const heroX=await p.locator('#b1-title').evaluate(el=>el.getBoundingClientRect().left);for(const el of await p.locator('main>.b1-section>.b1-section-heading').all()){const positions=await el.evaluate(el=>[el.querySelector('h2').getBoundingClientRect().left,el.querySelector('.b1-eyebrow').getBoundingClientRect().left]);assert(Math.abs(positions[1]-heroX)<2);if(await el.getAttribute('data-feature-side')!=='left')assert(Math.abs(positions[0]-heroX)<2);}
 const cards=p.locator('.b1-institute-card');assert.equal(await cards.count(),4);assert.deepEqual(await cards.locator('h3').allTextContents(),['About.','What makes success beautiful?','Team.','An invitation.']);assert.equal(await cards.locator('a:visible').count(),0);assert((await cards.first().boundingBox()).height<380);
 const invite=cards.last();await invite.locator('summary').click();assert.deepEqual(await invite.locator('a').evaluateAll(xs=>xs.map(el=>el.getAttribute('href'))),['/acknowledgement','/chapters']);assert((await invite.textContent()).includes('open a chapter'));
 await p.locator('#partners').scrollIntoViewIfNeeded();await p.locator('#partners .b1-partner-column').first().locator('img').waitFor();assert.equal(await p.locator('#partners .b1-partner-column').first().locator('img').count(),1);assert.equal(await p.locator('#partners .b1-partner-column').last().locator('img').count(),1);assert.equal(await p.locator('#partners a').count(),0);
 await p.getByRole('button',{name:'Open account menu for Editor'}).click();await p.locator('#homepage-account-menu .institute-account-menu').waitFor();assert.equal(await p.locator('#homepage-account-menu a[href="/dashboard/settings"]').count(),1);await p.keyboard.press('Escape');assert.equal(await p.locator('#homepage-account-menu').count(),0);
 console.log('PASS aligned headings, four compact Institute cards, links inside Read more, chapter invitation, founding-only partners and single profile dropdown.');
 nominationMode='award';await p.reload();await p.locator('.b1-institute-card').last().locator('summary').click();await p.locator('.b1-institute-card').last().locator('a[href="/nominate"]').waitFor({state:'attached'});assert.equal(await p.locator('.b1-institute-card').last().locator('a').count(),2);console.log('PASS invitation switches from acknowledgement to submission with settings.');
 await p.setViewportSize({width:390,height:844});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:'artifacts/homepage-space-phone.png',fullPage:true});assert.deepEqual(errors,[]);console.log('PASS phone layout without horizontal overflow.');
}finally{await browser.close();}
