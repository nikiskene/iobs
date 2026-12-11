import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { voicePaths, VOICE_ADMIN_FIELDS, type VoiceSubmission } from '../../lib/voices';
import FramedVoice from '../../components/voices/FramedVoice';
import '../../components/voices/voices.css';
import AdminVoiceUploads from '../../components/voices/AdminVoiceUploads';
import VoiceWaiverLinker from '../../components/voices/VoiceWaiverLinker';
export default function VoicesAdmin(){
 const [rows,setRows]=useState<VoiceSubmission[]>([]),[filter,setFilter]=useState('pending'),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notes,setNotes]=useState<Record<string,string>>({}),[busy,setBusy]=useState('');
 const load=useCallback(async()=>{setLoading(true);const {data,error}=await supabase.from('web_voices').select(VOICE_ADMIN_FIELDS).order('created_at',{ascending:false});if(error)setError(error.message);else setRows(data||[]);setLoading(false);},[]);
 useEffect(()=>{void load();},[load]);
 async function decide(row:VoiceSubmission,approve:boolean){setBusy(row.id);setError('');const result=await supabase.rpc('review_web_voice',{p_id:row.id,p_approve:approve,p_reason:notes[row.id]?.trim()||''});if(result.error)setError(result.error.message);else await load();setBusy('');}
 return <div className="voices-admin"><h1>Voices · uploads & review</h1><p>Watch the complete film and check the speaker’s permission and content before approving. Approval publishes it on the Voices page. Rejection removes it from the public gallery.</p><Link to="/voices" className="voice-link">Open public Voices page</Link><AdminVoiceUploads onUploaded={()=>{setFilter('all');void load();}}/><div className="voice-admin-filters" role="group" aria-label="Filter submissions">{['pending','draft','approved','rejected','withdrawn','all'].map(state=><button type="button" key={state} aria-pressed={filter===state} onClick={()=>setFilter(state)}>{state==='all'?'All submissions':state}</button>)}</div>
 {error&&<p role="alert">{error}</p>}{loading&&<p role="status">Loading submissions…</p>}
 {!loading&&!rows.filter(row=>filter==='all'||row.state===filter).length&&<p>No {filter==='all'?'':filter} submissions.</p>}
 <div className="voice-review-grid">{rows.filter(row=>filter==='all'||row.state===filter).map(row=><article className="voice-review" key={row.id}><FramedVoice voice={voicePaths(row)}/><p><strong>{row.state}</strong> · {new Date(row.created_at).toLocaleDateString()}</p>{row.review_reason&&<p>Last review: {row.review_reason}</p>}<VoiceWaiverLinker row={row} onChanged={()=>void load()}/>{['pending','approved','rejected'].includes(row.state)&&<><label>Review note<textarea value={notes[row.id]||''} onChange={event=>setNotes(current=>({...current,[row.id]:event.target.value}))} placeholder="Record your review decision (at least 10 characters)." rows={3}/></label><div className="voice-tools"><button type="button" className="voice-primary" disabled={busy===row.id||(notes[row.id]?.trim().length||0)<10} onClick={()=>void decide(row,true)}>{busy===row.id?'Saving…':'Approve and publish'}</button><button type="button" disabled={busy===row.id||(notes[row.id]?.trim().length||0)<10} onClick={()=>void decide(row,false)}>Reject / unpublish</button></div></>}</article>)}</div></div>;
}
