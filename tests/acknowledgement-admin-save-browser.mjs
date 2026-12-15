import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.IOBS_TEST_URL||'http://127.0.0.1:5187';
const browser=await chromium.launch();const page=await browser.newPage();
const uid='00000000-0000-4000-8000-000000000001';
let row={id:uid,company_name:'Photo save regression',website:'https://example.com',image_url:'',preview:'',description:'Existing description.',ray:'organizations',created_at:'2026-10-08',is_visible:true,principles:{offer:'Existing full answer.'}},updates=0,uploads=0;
await page.addInitScript(uid=>{localStorage.setItem('iobs-cookie-consent',JSON.stringify({version:1,analytics:false,savedAt:Date.now()}));localStorage.setItem('sb-bunfdlazirfheomhvjdz-auth-token',JSON.stringify({access_token:'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIwMDAwMDAwMC0wMDAwLTQwMDAtODAwMC0wMDAwMDAwMDAwMDEifQ.fixture',refresh_token:'fixture',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:uid,email:'fixture@example.com',aud:'authenticated',role:'authenticated'}}));},uid);
await page.route('**/*.supabase.co/**',async route=>{const request=route.request(),path=new URL(request.url()).pathname;let data=[];
 if(path.includes('/storage/')){if(request.method()==='POST'){uploads++;return route.fulfill({status:200,json:{Key:path}});}return route.fulfill({status:404,body:''});}
 if(path.endsWith('/profiles'))data={id:uid,full_name:'Admin fixture',is_active:true,role:'admin',is_team_member:true};
 if(path.endsWith('/nomination_settings'))data={mode:'acknowledgement'};
 if(path.endsWith('/acknowledgement_nominations')){
  if(request.method()==='PATCH'){const changes=request.postDataJSON();if(changes.preview===null)return route.fulfill({status:400,json:{code:'23502',message:'null value in column "preview" violates not-null constraint'}});assert.equal(typeof changes.preview,'string');assert(!('is_visible'in changes));row={...row,...changes};updates++;data=row;}else data=[row];
 }
 await route.fulfill({status:200,json:data});
});
try{
 await page.goto(`${base}/admin/content/acknowledgements`);await page.getByRole('button',{name:'Edit',exact:true}).click();
 const photo=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=160;canvas.height=100;canvas.getContext('2d').fillRect(0,0,160,100);return canvas.toDataURL('image/png').split(',')[1];});
 await page.getByLabel('Upload or replace photo').setInputFiles({name:'handover.png',mimeType:'image/png',buffer:Buffer.from(photo,'base64')});
 await page.getByRole('button',{name:'Save submission',exact:true}).click();
 await page.getByText('Submission updated, including its photo.',{exact:true}).waitFor();
 assert.equal(updates,1);assert.equal(uploads,1);assert.equal(row.preview,'');assert(row.image_url.includes('/acknowledgement-images/'));assert.equal(row.is_visible,true);assert.equal(row.principles.offer,'Existing full answer.');
 console.log('PASS blank optional preview + photo save: non-null empty string, upload persisted, publication and long copy preserved.');
}finally{await browser.close();}
