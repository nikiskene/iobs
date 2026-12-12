import { supabase } from './supabase';
import type { VoiceSubmission } from './voices';
type ReviewClient=Pick<typeof supabase,'rpc'>;
export const needsAdminVoicePermission=(row:VoiceSubmission)=>row.consent_kind==='waiver'&&!row.waiver_id;
export const canApproveVoice=(row:VoiceSubmission,userId?:string)=>!!userId&&row.state!=='withdrawn'&&!row.deleted_at&&!(row.state==='draft'&&row.consent_kind==='self'&&row.owner_id!==userId);
export async function reviewVoice(row:VoiceSubmission,approve:boolean,note:string,client:ReviewClient=supabase){
 const reason=note.trim()||(approve?'Watched the complete clip and checked its publication basis; approved for Voices.':'Not approved for the public Voices gallery after admin review.');
 const run=async(name:string,args:Record<string,unknown>)=>{const result=await client.rpc(name,args);if(result.error)throw result.error;};
 if(approve&&needsAdminVoicePermission(row)){
  await run('set_web_voice_admin_permission',{p_id:row.id,p_note:`Admin watched the complete clip and explicitly authorized publication without a signed waiver.${note.trim()?` Review note: ${note.trim()}`:''}`.slice(0,2000)});
 }
 if(approve&&row.state==='draft')await run('submit_web_voice',{p_id:row.id});
 await run('review_web_voice',{p_id:row.id,p_approve:approve,p_reason:reason.length<10?`Admin review: ${reason}`:reason});
}
