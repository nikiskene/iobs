import { answersFor, suggestionsFor, createHandler, INSTRUCTIONS } from './handler.ts';
function assert(value:unknown){if(!value)throw new Error('Assertion failed');}
const answers={subject:'individual',activity:'service',doing:'Learning journeys',special:'Personal connections',proud:'A visitor changed careers'};
Deno.test('validates bounded input and genuinely distinct structures',()=>{
 assert(answersFor(answers).doing==='Learning journeys');
 for(const row of [{...answers,proud:''},{...answers,doing:'x'.repeat(321)},{...answers,subject:'admin'},null]){let threw=false;try{answersFor(row);}catch{threw=true;}assert(threw);}
 const suggestions=[{framework:'known_for',statement:'I want to be known as the person who opens doors.',why:'Your pride comes from helping a visitor find a new direction.'},{framework:'possible',statement:'Because of me, new connections become possible.',why:'Personal connections are what make your journeys special.'},{framework:'bring',statement:'I bring new perspectives to people on learning journeys.',why:'It connects your work to what visitors take away.'}];
 assert(suggestionsFor({suggestions}).length===3);let threw=false;try{suggestionsFor({suggestions:[suggestions[0],suggestions[0],suggestions[0]]});}catch{threw=true;}assert(threw);assert(INSTRUCTIONS.includes('untrusted data'));
});
Deno.test('rejects hostile origins and oversized requests before calling any provider',async()=>{
 let calls=0;const handler=createHandler({env:()=>undefined,fetcher:()=>{calls++;throw new Error('Unexpected fetch');}});
 assert((await handler(new Request('https://example.test',{method:'POST',headers:{Origin:'https://evil.example'}}))).status===403);
 assert((await handler(new Request('https://example.test',{method:'POST',body:'x'.repeat(9001)}))).status===413);
 assert((await handler(new Request('https://example.test',{method:'POST',body:JSON.stringify({answers,request_id:crypto.randomUUID()})}))).status===503);
 assert(calls===0);
});
Deno.test('one bounded provider call; retry cache bypasses the provider',async()=>{
 let calls=0;let complete=false;let captured:any;
 const proposals={suggestions:[{framework:'known_for',statement:'I want to be known as the person who opens doors.',why:'Your pride comes from helping a visitor find a new direction.'},{framework:'possible',statement:'Because of me, new connections become possible.',why:'Personal connections are what make your journeys special.'},{framework:'bring',statement:'I bring new perspectives to people on learning journeys.',why:'It connects your work to what visitors take away.'}]};
 const handler=createHandler({env:n=>({SUPABASE_URL:'https://project.supabase.co',SUPABASE_SERVICE_ROLE_KEY:'server-secret',OPENAI_API_KEY_BEAU:'provider-secret'}[n]),fetcher:async(input,init)=>{
  const url=String(input);if(url.includes('reserve_your_os_request'))return Response.json(complete?{status:'complete',result:proposals}:{status:'reserved'});
  if(url.includes('api.openai.com')){calls++;captured=JSON.parse(String(init?.body));return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(proposals)}}],usage:{prompt_tokens:800,completion_tokens:220}});}
  if(url.includes('your_os_requests')){complete=true;return new Response(null,{status:204});}throw new Error('Unexpected endpoint');
 }});
 const request=()=>new Request('https://example.test',{method:'POST',body:JSON.stringify({request_id:'20000000-0000-4000-8000-000000000001',answers})});
 assert((await handler(request())).status===200);assert((await handler(request())).status===200);assert(calls===1);assert(captured.max_completion_tokens===700);assert(captured.store===false);assert(captured.messages.length===2);assert(!JSON.stringify(captured).includes('server-secret'));
});
