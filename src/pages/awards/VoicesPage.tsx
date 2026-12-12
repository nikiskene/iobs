import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { voicePaths, VOICE_ADMIN_FIELDS, type Voice, type VoiceSubmission } from '../../lib/voices';
import FramedVoice from '../../components/voices/FramedVoice';
import VoiceRecorder from '../../components/voices/VoiceRecorder';
import '../../components/voices/voices.css';

export default function VoicesPage(){
 const {user,isAdmin}=useAuth();
 const [voices,setVoices]=useState<Voice[]>([]),[mine,setMine]=useState<VoiceSubmission[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[more,setMore]=useState(false),[busy,setBusy]=useState(false);
 const load=useCallback(async(append=false)=>{
  setBusy(true);setError('');const offset=append?voices.length:0;
  const {data,error}=await supabase.rpc('list_public_web_voices').range(offset,offset+11);
  if(error)setError('The films could not be loaded. Please try again.');else{setVoices(current=>append?[...current,...(data||[])]:data||[]);setMore((data||[]).length===12);}
  setLoading(false);setBusy(false);
 },[voices.length]);
 useEffect(()=>{void load();/* Fetch once; pagination is explicit. */ // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 const loadMine=useCallback(async()=>{if(!user){setMine([]);return;}const {data}=await supabase.from('web_voices').select(VOICE_ADMIN_FIELDS).eq('owner_id',user.id).order('created_at',{ascending:false});setMine((data||[]).filter(row=>!row.deleted_at));},[user]);
 useEffect(()=>{void loadMine();},[loadMine]);
 async function withdraw(id:string){const result=await supabase.rpc('withdraw_web_voice',{p_id:id});if(result.error){setError(result.error.message);return;}void loadMine();void load();}
 return <main className="voices-page"><header className="voices-intro"><p className="voice-eyebrow">Beautiful Success, in your words</p><h1>What is your definition<br/>of Beautiful Success?</h1><p>Different lives. Different perspectives.<br/>A growing collection of voices exploring what success can mean.</p><a className="voice-link" href="#record">Share your definition <ArrowDown size={17}/></a>{isAdmin&&<Link className="voice-link" to="/admin/content/voices">Review submissions</Link>}</header>
 <section className="voices-gallery" aria-labelledby="voices-gallery-title"><div className="voices-gallery-heading"><h2 id="voices-gallery-title">A world of perspectives.</h2><p>Every film here has been reviewed and approved by the Institute.</p></div>
 {loading&&<p role="status">Loading perspectives…</p>}{error&&<p role="alert">{error} <button type="button" onClick={()=>void load()}>Try again</button></p>}
 {!loading&&!error&&!voices.length&&<div className="voice-gallery-empty"><p>The first approved perspectives will appear here.</p><a className="voice-link" href="#record">Be part of the conversation</a></div>}
 <div className="voices-grid">{voices.map(voice=><FramedVoice key={voice.id} voice={voice}/>)}</div>{more&&<button type="button" className="voice-primary" disabled={busy} onClick={()=>void load(true)}>{busy?'Loading…':'More perspectives'}</button>}</section>
 <VoiceRecorder onSubmitted={()=>void loadMine()}/>
 {!!mine.length&&<section className="voice-mine"><h2>Your submissions</h2><p>Pending films are visible only to you and the review team.</p><div className="voices-grid">{mine.map(row=><div key={row.id}><FramedVoice voice={voicePaths(row)}/><p className="voice-submission-state">{({draft:'Upload incomplete',pending:'Awaiting admin approval',approved:'Published',rejected:'Not approved',withdrawn:'Withdrawn'} as Record<string,string>)[row.state]}</p>{row.review_reason&&<p>{row.review_reason}</p>}{row.state!=='withdrawn'&&<button type="button" className="voice-link" onClick={()=>void withdraw(row.id)}>Withdraw this film</button>}</div>)}</div></section>}
 </main>;
}
