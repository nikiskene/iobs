import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import type { SignedVoiceWaiver } from '../../lib/voices';

export default function WaiverPicker({value,onChange,disabled=false}:{value:SignedVoiceWaiver|null;onChange:(waiver:SignedVoiceWaiver|null)=>void;disabled?:boolean}){
 const [query,setQuery]=useState(''),[results,setResults]=useState<SignedVoiceWaiver[]>([]),[loading,setLoading]=useState(false),[error,setError]=useState(''),[open,setOpen]=useState(false),[details,setDetails]=useState<(SignedVoiceWaiver&{signatureUrl?:string})|null>(null);
 useEffect(()=>{
  if(!open)return;
  let live=true;setLoading(true);
  const timer=setTimeout(()=>{setLoading(true);setError('');void supabase.rpc('search_voice_waivers',{p_query:query.trim()}).then(({data,error})=>{if(!live)return;if(error){setError('Signed waivers could not be loaded. The admin-upload SQL may still need to be applied.');setResults([]);}else setResults(data||[]);setLoading(false);});},250);
  return()=>{live=false;clearTimeout(timer);};
 },[query,open]);
 useEffect(()=>{setDetails(null);setError('');},[value?.id]);
 async function inspect(){if(!value)return;setError('');const {data,error}=await supabase.rpc('get_voice_waiver',{p_id:value.id});if(error||!data?.[0]){setError('This waiver could not be opened.');return;}const waiver=data[0] as SignedVoiceWaiver;let signatureUrl='';if(waiver.signature_path){const image=await supabase.storage.from('waiver-signatures').createSignedUrl(waiver.signature_path,300);if(image.error)setError('The signed record is available, but its signature image could not be loaded.');else signatureUrl=image.data.signedUrl;}setDetails({...waiver,signatureUrl});}
 return <div className="voice-waiver-picker">
  {value?<div className="voice-waiver-selected"><strong>{value.full_name}</strong><span>{value.email} · Signed {new Date(value.signed_at).toLocaleDateString()}</span><small>Release {value.legal_version} · {value.id}</small><div className="voice-tools"><button type="button" disabled={disabled} onClick={()=>void inspect()}>View signed waiver</button><button type="button" disabled={disabled} onClick={()=>{onChange(null);setOpen(true);}}>Choose a different waiver</button></div></div>:<button type="button" disabled={disabled} onClick={()=>setOpen(current=>!current)}>{open?'Close waiver search':'Find an existing signed waiver'}</button>}
  {open&&!value&&<div className="voice-waiver-search"><label>Search signed waivers by name or email<input value={query} onChange={event=>setQuery(event.target.value)} maxLength={120} placeholder="Name or email" disabled={disabled}/></label>{loading&&<p role="status">Searching waivers…</p>}{!loading&&!error&&!results.length&&<p>No signed waivers found. <a href="/works/waiver" target="_blank" rel="noopener">Open the waiver form</a>.</p>}<ul>{results.map(waiver=><li key={waiver.id}><button type="button" disabled={disabled} onClick={()=>{onChange(waiver);setOpen(false);}}><strong>{waiver.full_name}</strong><span>{waiver.email} · {new Date(waiver.signed_at).toLocaleDateString()}</span><small>{waiver.id}</small></button></li>)}</ul><p className="voice-help">Showing up to 25 matches. Type a name or email to narrow the results.</p></div>}
  {details&&details.id===value?.id&&<details className="voice-waiver-document" open><summary>Signed media release</summary><p>{details.legal_text}</p>{details.signatureUrl&&<img src={details.signatureUrl} alt={`Signature on ${details.full_name}'s media waiver`}/>}</details>}
  {error&&<p role="alert" className="voice-error">{error}</p>}
 </div>;
}
