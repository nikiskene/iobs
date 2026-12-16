import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.IOBS_TEST_URL||'http://127.0.0.1:5187',uid='00000000-0000-4000-8000-000000000001';
const browser=await chromium.launch();const context=await browser.newContext({viewport:{width:1440,height:1000}});const records=new Map();let reject=false,hidden=false;
const image='https://example.com/photo.png';const pixel=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
const acks=['a','b'].map(id=>({id,company_name:`Company ${id}`,image_url:image,preview:'Preview',description:'Story',is_visible:true,ray:'organizations',principles:{},created_at:'2026-12-01'}));
const chapters=['a','b'].map(id=>({id,name:`Chapter ${id}`,city:`City ${id}`,country:'Austria',continent:'Europe',latitude:48,longitude:16,status:'active',hero_image_url:image,headline:'Headline',description:'Story',email:'',head_member_id:null}));
const voices=['a','b'].map(id=>({id,owner_id:uid,speaker_name:`Speaker ${id}`,movie_name:'movie.mp4',state:'approved',consent_kind:'admin',created_at:'2026-12-01',show_frame:true,movie_path:`${id}/movie.mp4`,thumbnail_path:`${id}/thumbnail.jpg`}));
await context.addInitScript(uid=>{localStorage.setItem('iobs-cookie-consent',JSON.stringify({version:1,analytics:false,savedAt:Date.now()}));localStorage.setItem('sb-bunfdlazirfheomhvjdz-auth-token',JSON.stringify({access_token:'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEifQ.fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:uid,email:'fixture@example.com',aud:'authenticated',role:'authenticated'}}));},uid);
await context.route('https://example.com/**',r=>r.fulfill({status:200,contentType:'image/png',body:pixel}));
await context.route('**/*.supabase.co/**',async route=>{const req=route.request(),url=new URL(req.url()),path=url.pathname;let data=[];
 if(path.includes('/storage/')){if(path.includes('/object/sign/')){const paths=req.postDataJSON()?.paths;return route.fulfill({status:200,json:paths?paths.map(path=>({path,signedURL:'/object/sign/voice-videos/'+path+'?token=fixture'})):{signedURL:'/object/sign/voice-videos/thumbnail.jpg?token=fixture'}});}return route.fulfill({status:200,contentType:'image/png',body:pixel});}
 if(path.endsWith('/profiles'))data={id:uid,full_name:'Editor',is_active:true,role:'admin',is_team_member:true};
 if(path.endsWith('/nomination_settings'))data={mode:'acknowledgement'};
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
 for(const [kind,path]of [['acknowledgements','/admin/content/acknowledgements'],['voices','/admin/content/voices'],['chapters','/admin/members/chapters']]){
  await p.goto(base+path);if(kind==='chapters')await p.getByRole('button',{name:'Edit',exact:true}).first().click();
  const checks=()=>p.getByRole('checkbox',{name:'Feature on homepage',exact:true});await checks().first().check();await p.getByText('Saved. This replaces the previous homepage selection.').first().waitFor();assert.equal(records.get(`homepage_feature_${kind}`).body,'a');
  if(kind==='chapters'){await p.getByRole('button',{name:'Cancel',exact:true}).click();await p.getByRole('button',{name:'Edit',exact:true}).nth(1).click();}
  await (kind==='chapters'?checks().first():checks().nth(1)).check();await p.getByText('Saved. This replaces the previous homepage selection.').first().waitFor();for(let n=0;n<50&&records.get(`homepage_feature_${kind}`)?.body!=='b';n++)await new Promise(r=>setTimeout(r,100));assert.equal(records.get(`homepage_feature_${kind}`).body,'b');
  await p.reload();if(kind==='chapters')await p.getByRole('button',{name:'Edit',exact:true}).nth(1).click();await (kind==='chapters'?checks().first():checks().nth(1)).waitFor();assert.equal(await checks().evaluateAll(xs=>xs.filter(x=>x.checked).length),1);
 }
 console.log('PASS all three editors save one selection, replace it, and retain exactly one after reload.');
 await p.goto(base);for(const section of ['acknowledgements','principles','chapters','voices']){await p.locator('#'+section).scrollIntoViewIfNeeded();const feature=p.locator(`.b1-feature-${section}`);await feature.locator('img').first().waitFor();await feature.locator('a').waitFor();assert.equal(await feature.locator('a').getAttribute('href'),section==='acknowledgements'?'/acknowledgement':'/'+section);}
 const canvases=await p.locator('.b1-feature-stage').evaluateAll(xs=>xs.map(el=>el.getBoundingClientRect().width));assert(canvases.length>=4);assert(Math.max(...canvases)-Math.min(...canvases)<1);const voiceSize=await p.locator('.b1-feature-voices .b1-feature-picture').boundingBox();assert(Math.abs(voiceSize.width/voiceSize.height-1126/1397)<.002);assert.equal(await p.locator('#rays a').getAttribute('href'),'/principles#rays');for(const [id,side]of [['acknowledgements','right'],['principles','left'],['rays','right'],['chapters','left'],['voices','right']])assert.equal(await p.locator('#'+id+'>.b1-section-heading').getAttribute('data-feature-side'),side);console.log('PASS equal image canvases, alternating sides and uncropped voice-frame proportions.');
 await p.locator('#principles').scrollIntoViewIfNeeded();await p.locator('#principles .b1-section-heading').screenshot({path:'artifacts/homepage-feature-desktop.png'});
 await p.setViewportSize({width:390,height:844});await p.locator('#principles .b1-section-heading').screenshot({path:'artifacts/homepage-feature-phone.png'});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));for(const section of ['voices','chapters','acknowledgements','principles','rays']){assert.equal(await p.locator(`#${section} .b1-rail, #${section} .b1-section-links, #${section} video, #${section} .b1-story`).count(),0);assert.equal(await p.locator(`#${section}>*`).count(),1);}
 await p.goto(base+'/principles');for(const id of ['offer','create','echo','momentum','legacy'])await p.locator('#'+id).waitFor();await p.locator('#rays .principles-reference-rays article').last().waitFor();assert.equal(await p.locator('#rays .principles-reference-rays article').count(),7);console.log('PASS five complete principles and seven rays remain on the Principles page.');
 console.log('PASS introductions, featured images and collection links only; no collection rails, stories or players on the homepage; phone layout has no overflow.');
 hidden=true;await p.goto(base);await p.locator('#acknowledgements').scrollIntoViewIfNeeded();await p.waitForTimeout(500);assert.equal(await p.locator('.b1-feature-acknowledgements img').count(),0);await p.locator('#voices').scrollIntoViewIfNeeded();await p.waitForTimeout(500);assert.equal(await p.locator('.b1-feature-voices img').count(),0);console.log('PASS unpublished selections cannot leak into public featured media.');
 await p.goto(base+'/admin/content/acknowledgements');reject=true;await p.getByRole('checkbox',{name:'Feature on homepage'}).nth(1).uncheck();await p.getByRole('alert').filter({hasText:'Save refused'}).waitFor();assert.equal(records.get('homepage_feature_acknowledgements').body,'b');assert(await p.getByRole('checkbox',{name:'Feature on homepage'}).nth(1).isChecked());console.log('PASS failed saves retain the existing selection and show an error.');assert.deepEqual(errors,[]);
}finally{await browser.close();}
