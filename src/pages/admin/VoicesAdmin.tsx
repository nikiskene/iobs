import VoiceWaiverDirectory from '../../components/voices/VoiceWaiverDirectory';
import VoiceSpeakerName from '../../components/voices/VoiceSpeakerName';
import HomepageFeatureCheckbox from '../../components/homepage/HomepageFeatureCheckbox';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { canApproveVoice, needsAdminVoicePermission, reviewVoice } from '../../lib/voiceReview';
import { useAuth } from '../../hooks/useAuth';
import { voicePaths, VOICE_ADMIN_FIELDS, type VoiceSubmission } from '../../lib/voices';
import FramedVoice from '../../components/voices/FramedVoice';
import '../../components/voices/voices.css';
import AdminVoiceUploads from '../../components/voices/AdminVoiceUploads';
import VoiceFrameToggle from '../../components/voices/VoiceFrameToggle';
import VoiceAdminPermission from '../../components/voices/VoiceAdminPermission';
import VoiceClipEdits from '../../components/voices/VoiceClipEdits';
import { VOICE_BUCKET } from '../../lib/voices';
import VoiceWaiverLinker from '../../components/voices/VoiceWaiverLinker';
const labels:Record<string,string>={all:'All clips',pending:'Awaiting approval',draft:'Private drafts',approved:'Published',rejected:'Not approved',withdrawn:'Withdrawn',deleted:'Deleted'};
const matches=(row:VoiceSubmission,state:string)=>state==='deleted'?!!row.deleted_at:!row.deleted_at&&(state==='all'||row.state===state);
export default function VoicesAdmin(){
 const {user}=useAuth();
 const [rows,setRows]=useState<VoiceSubmission[]>([]),[filter,setFilter]=useState('all'),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notes,setNotes]=useState<Record<string,string>>({}),[checked,setChecked]=useState<Record<string,boolean>>({}),[busy,setBusy]=useState('');
 const load=useCallback(async()=>{setLoading(true);const {data,error}=await supabase.from('web_voices').select(VOICE_ADMIN_FIELDS).order('created_at',{ascending:false});if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{void load();},[load]);
 async function remove(row:VoiceSubmission){
  if(!window.confirm(`Permanently delete the video and thumbnails for “${row.speaker_name}”? This cannot be undone. The signed waiver will be kept.`))return;
  setBusy(row.id);setError('');try{const result=await supabase.rpc('delete_web_voice',{p_id:row.id});if(result.error)throw result.error;const paths=(result.data as {path:string}[]||[]).map(item=>item.path);if(paths.length){const removed=await supabase.storage.from(VOICE_BUCKET).remove(paths);if(removed.error)throw new Error(`The clip is hidden, but its files could not be deleted. Retry deletion: ${removed.error.message}`);}await load();}catch(e){setError((e as Error).message);await load();}finally{setBusy('');}
 }
 async function decide(row:VoiceSubmission,approve:boolean){
  if(approve&&!checked[row.id])return;setBusy(row.id);setError('');
  try{
   await reviewVoice(row,approve,notes[row.id]||'');
   setChecked(current=>({...current,[row.id]:false}));await load();
  }catch(e){setError((e as Error).message);await load();}finally{setBusy('');}
 }
 return <div className="voices-admin"><h1>Voices · uploads & review</h1><p>Upload or record → record the publication basis → watch the clip → approve and publish. Your own uploads use the same approval controls.</p><div className="voice-tools"><Link to="/voices" className="voice-link">Open public Voices page</Link><a className="voice-link" href="#voice-admin-new-upload">Upload more clips</a><a className="voice-link" href="#voice-signed-waivers">Signed waivers</a></div>
 <section id="voice-review-list" className="voice-review-section" aria-labelledby="voice-review-heading"><h2 id="voice-review-heading">Uploaded clips · review & publish</h2><p>All clips are shown, including private drafts. Nothing appears publicly until you approve it.</p><div className="voice-admin-filters" role="group" aria-label="Filter submissions">{Object.entries(labels).map(([state,label])=><button type="button" key={state} aria-pressed={filter===state} onClick={()=>setFilter(state)}>{label} ({rows.filter(row=>matches(row,state)).length})</button>)}</div>
 {error&&<p role="alert">{error}</p>}{loading&&<p role="status">Loading submissions…</p>}
 {!loading&&!rows.filter(row=>matches(row,filter)).length&&<p>{filter==='all'?'No uploaded clips yet. Use “Upload more clips” below.':`No clips in “${labels[filter]}”. Choose “All clips” to see your other uploads.`}</p>}
 <div className="voice-review-grid">{rows.filter(row=>matches(row,filter)).map(row=>{
  const missingWaiver=needsAdminVoicePermission(row);
  const ownerDraft=row.state==='draft'&&row.consent_kind==='self'&&row.owner_id!==user?.id;
  const publishable=canApproveVoice(row,user?.id);
  return <article className="voice-review" key={row.id}><p className="voice-status-badge">{row.deleted_at?'Deleted · private audit record':labels[row.state]||row.state}</p>{!row.deleted_at&&<FramedVoice voice={voicePaths(row)}/>}<div className="voice-tools"><button type="button" disabled={busy===row.id} onClick={()=>void remove(row)}>{row.deleted_at?'Retry file deletion':'Delete clip'}</button></div>{row.state!=='withdrawn'&&!row.deleted_at&&<VoiceSpeakerName row={row} onChanged={()=>void load()}/>} {row.state!=='withdrawn'&&<VoiceClipEdits row={row} onChanged={()=>{setChecked(current=>({...current,[row.id]:false}));void load();}}/>}{row.state!=='withdrawn'&&<VoiceFrameToggle row={row} onChanged={()=>void load()}/>}<HomepageFeatureCheckbox kind="voices" id={row.id} eligible={row.state==='approved'&&!row.deleted_at}/><p>Uploaded {new Date(row.created_at).toLocaleDateString()}</p>{row.review_reason&&<p>Last review: {row.review_reason}</p>}{!row.deleted_at&&<VoiceWaiverLinker row={row} onChanged={()=>{setChecked(current=>({...current,[row.id]:false}));void load();}}/>}{row.state!=='withdrawn'&&!missingWaiver&&<VoiceAdminPermission row={row} onChanged={()=>{setChecked(current=>({...current,[row.id]:false}));void load();}}/>}{row.state!=='withdrawn'&&<div className="voice-publish-panel"><h3>{row.state==='approved'?'Published on Voices':'Approve this clip'}</h3>{missingWaiver&&<p>No signed waiver is linked. Confirm below to record your admin authorization and publish this clip. You can add context in the optional review note.</p>}{ownerDraft&&<p>The contributor needs to submit this private draft before an admin can publish it.</p>}{row.state!=='approved'&&<label className="voice-consent"><input type="checkbox" checked={!!checked[row.id]} disabled={!publishable||busy===row.id} onChange={event=>setChecked(current=>({...current,[row.id]:event.target.checked}))}/>{missingWaiver?'I watched the complete clip and authorize its publication without a signed waiver.':'I watched the complete clip and checked the basis for publication.'}</label>}<label>Review note (optional)<textarea value={notes[row.id]||''} onChange={event=>setNotes(current=>({...current,[row.id]:event.target.value}))} placeholder="Optional context for this decision" rows={2}/></label><div className="voice-tools">{row.state!=='approved'&&<button type="button" className="voice-primary" disabled={busy===row.id||!publishable||!checked[row.id]} onClick={()=>void decide(row,true)}>{busy===row.id?'Saving…':'Approve and publish'}</button>}{['pending','approved','rejected'].includes(row.state)&&<button type="button" disabled={busy===row.id} onClick={()=>void decide(row,false)}>{row.state==='approved'?'Unpublish clip':'Do not approve'}</button>}</div>{publishable&&row.state!=='approved'&&!checked[row.id]&&<p className="voice-help">Tick the review confirmation to enable “Approve and publish.”</p>}</div>}</article>;
 })}</div></section>
 <VoiceWaiverDirectory/><div id="voice-admin-new-upload"><AdminVoiceUploads onUploaded={()=>{setFilter('all');void load().then(()=>document.getElementById('voice-review-list')?.scrollIntoView({behavior:'smooth'}));}}/></div></div>;
}
