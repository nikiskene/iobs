import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
const base=process.env.IOBS_TEST_URL||'http://127.0.0.1:5187';
const catalog=JSON.parse(await readFile('/tmp/iobs-homepage-catalog.json','utf8'));
const probes=[];
const rows=catalog.map(entry=>{const row={...entry.row,id:`probe-${entry.key}`};for(const [field,label]of Object.entries(entry.fields)){const marker=`CMSPROBE_${entry.key}_${field}`;let value=marker;if(field.startsWith('media_'))value=`https://example.com/${marker}.png`;else if(label.toLowerCase().includes('destination'))value=`/cms-audit/${marker}`;row[field]=value;probes.push({key:entry.key,field,marker});}return row;});
for(const kind of ['voices','chapters','acknowledgements'])rows.push({content_key:`homepage_feature_${kind}`,locale:'en',section:'homepage_features',body:kind==='voices'?'voice-fixture':kind==='chapters'?'chapter-fixture':'ack-fixture',is_active:true});
const browser=await chromium.launch();let evidence='';const errors=[];
try{for(const admin of [false,true]){
 const context=await browser.newContext();
 await context.addInitScript(admin=>{localStorage.setItem('iobs-cookie-consent',JSON.stringify({version:1,analytics:false,savedAt:Date.now()}));if(admin)localStorage.setItem('sb-bunfdlazirfheomhvjdz-auth-token',JSON.stringify({access_token:'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEifQ.fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:'00000000-0000-4000-8000-000000000001',email:'fixture@example.com',aud:'authenticated',role:'authenticated'}}));window.IntersectionObserver=class{constructor(callback){this.callback=callback;}observe(target){requestAnimationFrame(()=>this.callback([{isIntersecting:true,target}]));}unobserve(){}disconnect(){}};},admin);
 await context.route('https://example.com/**',route=>route.fulfill({status:404,body:''}));
 await context.route('**/*.supabase.co/**',route=>{const path=new URL(route.request().url()).pathname;let data=[];
  if(path.includes('/object/sign/'))return route.fulfill({status:200,json:{signedURL:'/object/sign/voice-videos/poster.jpg?token=fixture'}});
  if(path.endsWith('/award_site_content'))data=rows;
  if(path.endsWith('/profiles'))data={id:'00000000-0000-4000-8000-000000000001',full_name:'Editor fixture',is_active:true,role:'admin'};
  if(path.endsWith('/has_beau_access'))data=false;
  if(path.endsWith('/nomination_settings'))data={mode:admin?'award':'acknowledgement'};
  if(path.endsWith('/list_acknowledgements_preview'))data=[{id:'ack-fixture',company_name:'Acknowledgement fixture',image_url:'https://example.com/ack.jpg',preview:'A short preview.',description:'A full description.',principles:{offer:'A contribution.'},created_at:'2026-10-08',website:null,ray:'organizations',upvotes:0,downvotes:0,my_vote:0}];
  if(path.endsWith('/chapters'))data=[{id:'chapter-fixture',city:'City fixture',name:'Chapter fixture',headline:'Local headline',description:'Local story',continent:'Europe',hero_image_url:'https://example.com/chapter.jpg',email:''}];
  if(path.endsWith('/list_public_web_voices'))data=[{id:'voice-fixture',speaker_name:'Voice fixture',movie_path:'fixture/movie.mp4',thumbnail_path:'fixture/thumbnail.jpg'}];
  return route.fulfill({status:200,json:data});
 });
 const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));page.on('request',request=>{evidence+=' '+request.url();});
 await page.goto(base);await page.getByText('CMSPROBE_light_hero_headline',{exact:true}).waitFor();
 evidence+=' '+await page.locator('body').textContent();evidence+=' '+await page.locator('[href],[src],[alt],[poster]').evaluateAll(elements=>elements.flatMap(el=>['href','src','alt','poster'].map(attr=>el.getAttribute(attr)||'')).join(' '));for(const detail of await page.locator('#institute details').all())await detail.evaluate(el=>el.open=true);evidence+=' '+await page.locator('body').textContent();evidence+=' '+await page.locator('[href]').evaluateAll(xs=>xs.map(el=>el.getAttribute('href')).join(' '));await page.goto(base+'/principles');await page.getByText('CMSPROBE_light_question_offer_headline',{exact:true}).waitFor();evidence+=' '+await page.locator('body').textContent();await context.close();
 }
 const missing=probes.filter(probe=>!evidence.includes(probe.marker));assert.deepEqual(missing,[],'An exposed CMS field has no rendered consumer');assert.deepEqual(errors,[]);
 console.log(`PASS all ${probes.length} editable fields across ${catalog.length} homepage blocks reach the actual signed-out/signed-in page, links, media requests or alt text.`);
}finally{await browser.close();}
