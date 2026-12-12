import assert from 'node:assert/strict';
import {createServer} from 'vite';
const server=await createServer({server:{middlewareMode:true},appType:'custom'});
try{
 const {reviewVoice,needsAdminVoicePermission,canApproveVoice}=await server.ssrLoadModule('/src/lib/voiceReview.ts');
 const draft={owner_id:'admin',id:'fixture',state:'draft',consent_kind:'waiver',waiver_id:null};
 const calls=[];const client={rpc:async(name,args)=>{calls.push({name,args});return {error:null};}};
 assert.equal(needsAdminVoicePermission(draft),true);
 assert.equal(canApproveVoice(draft,'admin'),true);assert.equal(canApproveVoice({...draft,state:'pending'},'admin'),true);
 assert.equal(canApproveVoice({...draft,state:'withdrawn'},'admin'),false);assert.equal(canApproveVoice({...draft,deleted_at:'now'},'admin'),false);
 assert.equal(canApproveVoice({...draft,consent_kind:'self',owner_id:'other'},'admin'),false);assert.equal(canApproveVoice(draft),false);
 await reviewVoice(draft,true,'Humanoid clip',client);
 assert.deepEqual(calls.map(x=>x.name),['set_web_voice_admin_permission','submit_web_voice','review_web_voice']);
 assert.match(calls[0].args.p_note,/explicitly authorized publication without a signed waiver/);assert.match(calls[0].args.p_note,/Humanoid clip/);
 calls.length=0;await reviewVoice({...draft,state:'pending'},true,'',client);assert.deepEqual(calls.map(x=>x.name),['set_web_voice_admin_permission','review_web_voice']);
 calls.length=0;await reviewVoice({...draft,waiver_id:'signed'},true,'',client);assert.deepEqual(calls.map(x=>x.name),['submit_web_voice','review_web_voice']);
 calls.length=0;await reviewVoice({...draft,consent_kind:'admin'},true,'',client);assert.deepEqual(calls.map(x=>x.name),['submit_web_voice','review_web_voice']);
 calls.length=0;await reviewVoice({...draft,state:'pending'},false,'No',client);assert.deepEqual(calls.map(x=>x.name),['review_web_voice']);assert.match(calls[0].args.p_reason,/Admin review:/);
 for(const failing of ['set_web_voice_admin_permission','submit_web_voice']){
  const attempted=[];await assert.rejects(reviewVoice(draft,true,'',{rpc:async(name)=>{attempted.push(name);return{error:name===failing?new Error('Fixture failure'):null};}}),/Fixture failure/);
  assert(!attempted.includes('review_web_voice'));
 }
 console.log('Approval flow passed: waiverless draft/pending, linked waiver, existing admin permission, rejection, and no publication after a failed permission/submission step.');
}finally{await server.close();}
