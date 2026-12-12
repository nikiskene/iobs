import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { voicePaths, VOICE_ADMIN_FIELDS, type VoiceSubmission } from '../../lib/voices';
import FramedVoice from '../../components/voices/FramedVoice';
import '../../components/voices/voices.css';
import AdminVoiceUploads from '../../components/voices/AdminVoiceUploads';
import VoiceWaiverLinker from '../../components/voices/VoiceWaiverLinker';
const labels:Record<string,string>={all:'All clips',pending:'Awaiting approval',draft:'Private drafts',approved:'Published',rejected:'Not approved',withdrawn:'Withdrawn'};
export default function VoicesAdmin(){
 const {user}=useAuth();
 const [rows,setRows]=useState<VoiceSubmission[]>([]),[filter,setFilter]=useState('all'),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notes,setNotes]=useState<Record<string,string>>({}),[checked,setChecked]=useState<Record<string,boolean>>({}),[busy,setBusy]=useState('');
 const load=useCallback(async()=>{setLoading(true);const {data,error}=await supabase.from('web_voices').select(VOICE_ADMIN_FIELDS).order('created_at',{ascending:false});if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{void load();},[load]);
 async function decide(row:VoiceSubmission,approve:boolean){
  if(approve&&!checked[row.id])return;setBusy(row.id);setError('');
  try{
   if(approve&&row.state==='draft'){const queued=await supabase.rpc('submit_web_voice',{p_id:row.id});if(queued.error)throw queued.error;}
   const reason=notes[row.id]?.trim()|| (approve?'Watched the complete clip and checked speaker permission; approved for Voices.':'Not approved for the public Voices gallery after admin review.');
   const result=await supabase.rpc('review_web_voice',{p_id:row.id,p_approve:approve,p_reason:reason.length<10?`Admin review: ${reason}`:reason});if(result.error)throw result.error;
   setChecked(current=>({...current,[row.id]:false}));await load();
  }catch(e){setError((e as Error).message);await load();}finally{setBusy('');}
 }
 return <div className="voices-admin"><h1>Voices · uploads & review</h1><p>Upload or record → link the speaker’s permission → watch the clip → approve and publish. Your own uploads use the same approval controls.</p><div className="voice-tools"><Link to="/voices" className="voice-link">Open public Voices page</Link><a className="voice-link" href="#voice-admin-new-upload">Upload more clips</a></div>
 <section id="voice-review-list" className="voice-review-section" aria-labelledby="voice-review-heading"><h2 id="voice-review-heading">Uploaded clips · review & publish</h2><p>All clips are shown, including private drafts. Nothing appears publicly until you approve it.</p><div className="voice-admin-filters" role="group" aria-label="Filter submissions">{Object.entries(labels).map(([state,label])=><button type="button" key={state} aria-pressed={filter===state} onClick={()=>setFilter(state)}>{label} ({state==='all'?rows.length:rows.filter(row=>row.state===state).length})</button>)}</div>
 {error&&<p role="alert">{error}</p>}{loading&&<p role="status">Loading submissions…</p>}
 {!loading&&!rows.filter(row=>filter==='all'||row.state===filter).length&&<p>{filter==='all'?'No uploaded clips yet. Use “Upload more clips” below.':`No clips in “${labels[filter]}”. Choose “All clips” to see your other uploads.`}</p>}
 <div className="voice-review-grid">{rows.filter(row=>filter==='all'||row.state===filter).map(row=>{
  const missingWaiver=row.consent_kind==='waiver'&&!row.waiver_id;
  const ownerDraft=row.state==='draft'&&row.consent_kind!=='waiver'&&row.owner_id!==user?.id;
  const publishable=!missingWaiver&&!ownerDraft&&row.state!=='withdrawn';
  return <article className="voice-review" key={row.id}><p className="voice-status-badge">{labels[row.state]||row.state}</p><FramedVoice voice={voicePaths(row)}/><p>Uploaded {new Date(row.created_at).toLocaleDateString()}</p>{row.review_reason&&<p>Last review: {row.review_reason}</p>}<VoiceWaiverLinker row={row} onChanged={()=>void load()}/>{row.state!=='withdrawn'&&<div className="voice-publish-panel"><h3>{row.state==='approved'?'Published on Voices':'Approve this clip'}</h3>{missingWaiver&&<p>First associate the speaker’s signed waiver above. Approval will then become available.</p>}{ownerDraft&&<p>The contributor needs to submit this private draft before an admin can publish it.</p>}{row.state!=='approved'&&<label className="voice-consent"><input type="checkbox" checked={!!checked[row.id]} disabled={!publishable||busy===row.id} onChange={event=>setChecked(current=>({...current,[row.id]:event.target.checked}))}/>I watched the complete clip and checked the speaker’s permission.</label>}<label>Review note (optional)<textarea value={notes[row.id]||''} onChange={event=>setNotes(current=>({...current,[row.id]:event.target.value}))} placeholder="Optional context for this decision" rows={2}/></label><div className="voice-tools">{row.state!=='approved'&&<button type="button" className="voice-primary" disabled={busy===row.id||!publishable||!checked[row.id]} onClick={()=>void decide(row,true)}>{busy===row.id?'Saving…':'Approve and publish'}</button>}{['pending','approved','rejected'].includes(row.state)&&<button type="button" disabled={busy===row.id} onClick={()=>void decide(row,false)}>{row.state==='approved'?'Unpublish clip':'Do not approve'}</button>}</div>{publishable&&row.state!=='approved'&&!checked[row.id]&&<p className="voice-help">Tick the review confirmation to enable “Approve and publish.”</p>}</div>}</article>;
 })}</div></section>
 <div id="voice-admin-new-upload"><AdminVoiceUploads onUploaded={()=>{setFilter('all');void load().then(()=>document.getElementById('voice-review-list')?.scrollIntoView({behavior:'smooth'}));}}/></div></div>;
}
