import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.IOBS_TEST_URL||'http://127.0.0.1:5187';
const catalog=JSON.parse(await readFile('/tmp/iobs-homepage-catalog.json','utf8'));
const uid='00000000-0000-4000-8000-000000000001';
const browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:1000}});
let records=new Map(catalog.map(entry=>[entry.key,{...entry.row,id:`fixture-${entry.key}`}])) ,writes=0,uploads=0,failNext=false,ackImage='https://example.com/old-photo.png';
records.set('homepage_feature_acknowledgements',{content_key:'homepage_feature_acknowledgements',locale:'en',section:'homepage_features',body:uid,is_active:true});
const errors=[];const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
async function mock(ctx,{admin=true}={}){
 await ctx.addInitScript(({uid,admin})=>{localStorage.setItem('iobs-cookie-consent',JSON.stringify({version:1,analytics:false,savedAt:Date.now()}));if(admin)localStorage.setItem('sb-bunfdlazirfheomhvjdz-auth-token',JSON.stringify({access_token:'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEifQ.fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:uid,email:'fixture@example.com',aud:'authenticated',role:'authenticated'}}));},{uid,admin});
 await ctx.route('https://example.com/**',route=>route.fulfill({status:200,contentType:'image/png',body:pixel}));
 await ctx.route('**/*.supabase.co/**',async route=>{const req=route.request(),path=new URL(req.url()).pathname;let data=[];
  if(path.includes('/storage/')){if(req.method()==='POST'){uploads++;return route.fulfill({status:200,json:{Key:path}});}return route.fulfill({status:200,contentType:'image/png',body:pixel});}
  if(path.endsWith('/profiles'))data={id:uid,full_name:'Editor fixture',is_active:true,role:admin?'admin':'member',is_team_member:true};
  if(path.endsWith('/nomination_settings'))data={mode:'acknowledgement'};
  if(path.endsWith('/has_beau_access'))data=false;
  if(path.endsWith('/award_site_content')){if(req.method()==='POST'){if(failNext){failNext=false;return route.fulfill({status:400,json:{message:'Fixture save rejected'}});}for(const row of req.postDataJSON())records.set(row.content_key,{...row,id:`fixture-${row.content_key}`});writes++;}data=[...records.values()];}
  if(path.endsWith('/list_acknowledgements_preview'))data=[{id:uid,company_name:'Shared acknowledgement',website:null,image_url:ackImage,preview:'A published preview.',description:'A full unchanged story.',ray:'organizations',principles:{offer:'A contribution.'},created_at:'2026-10-08',upvotes:0,downvotes:0,my_vote:0}];
  if(path.endsWith('/list_public_web_voices'))data=[{id:uid,speaker_name:'Speaker fixture',movie_path:'fixture/movie.mp4',thumbnail_path:'fixture/thumbnail.jpg'}];
  await route.fulfill({status:200,json:data});
 });
}
await mock(context);const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
const choose=key=>page.goto(`${base}/admin/content/homepage?entry=${key}`);
const save=async()=>{await page.locator('.home-cms-savebar button').click();await page.getByText('Saved. This block is now published.',{exact:true}).waitFor();};
try{
 await choose('light_question_offer');await page.getByLabel('Main question',{exact:true}).fill('What can they offer, in their own words?');await page.getByText('What can they offer, in their own words?',{exact:true}).last().waitFor();assert.equal(writes,0);
 page.once('dialog',dialog=>dialog.dismiss());await page.getByRole('link',{name:'Back to Site',exact:true}).click();assert(page.url().includes('/admin/content/homepage'));assert.equal(await page.getByLabel('Main question',{exact:true}).inputValue(),'What can they offer, in their own words?');
 await page.getByText('Preview in the Principles page layout',{exact:true}).click();const iframe=page.frameLocator('iframe[title="Actual homepage draft preview"]');await iframe.getByText('What can they offer, in their own words?',{exact:true}).waitFor();assert.equal(writes,0);await save();assert.equal(records.get('light_question_offer').headline,'What can they offer, in their own words?');
 console.log('PASS unsaved navigation protection; live mini preview and actual homepage iframe update before save; draft does not publish; exact text survives save.');
 const publicPage=await context.newPage();publicPage.on('pageerror',error=>errors.push(error.message));await publicPage.goto(base);await publicPage.locator('#acknowledgements').scrollIntoViewIfNeeded();await publicPage.locator('.b1-feature-acknowledgements img').waitFor();assert((await publicPage.locator('.b1-feature-acknowledgements img').getAttribute('src')).includes('old-photo'));
 await choose('light_home_reading_offer');const body=page.getByLabel('Full reading and research (Markdown)',{exact:true});assert((await body.inputValue()).includes('198,213'));const full=await body.inputValue();await body.fill(full+'\n\nA complete new closing paragraph.');failNext=true;await page.locator('.home-cms-savebar button').click();await page.getByRole('alert').getByText('Fixture save rejected').waitFor();assert(!records.get('light_home_reading_offer').body.includes('new closing'));await save();assert(records.get('light_home_reading_offer').body.endsWith('A complete new closing paragraph.'));
 console.log('PASS full long copy retained; failed save stays unsaved; retry publishes complete text.');
 await choose('light_home_image_institute_introduction');const png=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=160;canvas.height=100;canvas.getContext('2d').fillRect(0,0,160,100);return canvas.toDataURL('image/png').split(',')[1];});const before=uploads;await page.getByLabel('Upload homepage photo').setInputFiles({name:'scene.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});await page.locator('.home-cms-mini img').waitFor();assert.equal(uploads,before);await page.getByLabel('Image description (alt text)',{exact:true}).fill('People in a full scene');await save();assert.equal(uploads,before+1);assert(records.get('light_home_image_institute_introduction').media_url.includes('homepage-images'));
 console.log('PASS photo stages locally with a real thumbnail, then uploads only on save.');
 await choose('light_home_milestone_festival');await page.getByLabel('Details (shared with the onepager)',{exact:true}).fill('September 2027 · Dubai World Trade Centre. A shared, updated festival plan.');await page.getByLabel('Display position',{exact:true}).fill('12');await save();await publicPage.goto(base);await publicPage.getByText('A shared, updated festival plan.',{exact:false}).waitFor();await publicPage.setViewportSize({width:390,height:844});await publicPage.goto(base+'/1p');await publicPage.getByRole('button',{name:'Read the 2027 plan'}).click();await publicPage.locator('dialog[open]').getByText('A shared, updated festival plan.',{exact:false}).waitFor();await publicPage.keyboard.press('Escape');await publicPage.setViewportSize({width:1440,height:1000});
 await choose('light_home_festival_day_2');await page.getByLabel('Programme',{exact:true}).fill('Talks, a fashion show, a digital magician, future insights and a DJ.');await save();await publicPage.goto(base);await publicPage.locator('#festival').getByText('Talks, a fashion show, a digital magician, future insights and a DJ.',{exact:true}).waitFor();
 console.log('PASS festival programme edits publish, and ordered milestones share one source across homepage and onepager.');

 await choose('light_home_ray_7');await page.getByRole('checkbox').uncheck();await save();await publicPage.goto(base+'/principles');await publicPage.locator('#rays').waitFor();await publicPage.waitForFunction(()=>!document.querySelector('[data-cms-key="light_home_ray_7"]'));assert.equal(await publicPage.locator('[data-cms-key="light_home_ray_7"]').count(),0);
 await choose('light_stories');await page.getByRole('button',{name:'Move up',exact:true}).click();await page.getByText('Section order saved.',{exact:true}).waitFor();await publicPage.goto(base);await publicPage.waitForFunction(()=>document.querySelector('main>.b1-section')?.id==='acknowledgements');assert.equal(await publicPage.locator('main>.b1-section').first().getAttribute('id'),'acknowledgements');
 console.log('PASS visibility and section order change the public layout.');
 ackImage='https://example.com/replaced-photo.png';await choose('light_footer');await page.getByLabel('Statement',{exact:true}).fill('A revised footer statement.');await save();await publicPage.waitForFunction(()=>document.querySelector('.b1-feature-acknowledgements img')?.getAttribute('src')?.includes('replaced-photo'));
 console.log('PASS a saved CMS update refreshes acknowledgement photos in another already-open tab.');
 await page.goto(`${base}/admin/content/site-copy?section=light_principles`);await page.waitForURL(/\/admin\/content\/homepage/);await page.goto(`${base}/admin/content/site-copy?view=archive`);await page.getByRole('heading',{name:'Previous versions archive',exact:true}).waitFor();assert(await page.getByRole('button',{name:/v3_hero ·/}).count());
 await choose('light_question_offer');await page.getByLabel('Main question',{exact:true}).waitFor();await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'artifacts/homepage-cms-desktop.png',fullPage:true});await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:'artifacts/homepage-cms-phone.png',fullPage:true});
 await publicPage.goto(`${base}/b1#principles`);await publicPage.waitForURL(url=>url.pathname==='/'&&url.hash==='#principles');
 console.log('PASS old CMS links route to the current editor; previous designs are separate; phone layout has no horizontal overflow; B1 redirects to the canonical homepage.');
 assert.deepEqual(errors,[]);const guest=await browser.newContext();await mock(guest,{admin:false});const g=await guest.newPage();await g.goto(`${base}/admin/content/homepage`);await g.waitForURL(/\/login/);await guest.close();console.log('PASS signed-out visitors cannot open the editor.');
}finally{await browser.close();}
