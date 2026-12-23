import {useEffect,useState} from 'react';
import {supabase} from '../../lib/supabase';
import {VOICE_BUCKET,type Voice} from '../../lib/voices';
export default function YourSuccessHero(){
 const [portraits,setPortraits]=useState<{url:string;name:string}[]>([]);
 useEffect(()=>{let active=true;void(async()=>{
  const {data,error}=await supabase.rpc('list_public_web_voices');if(error||!data?.length)return;
  const voices=(data as Voice[]).filter(v=>v.thumbnail_path).slice(0,6);
  if(!voices.length)return;
  const {data:images,error:mediaError}=await supabase.storage.from(VOICE_BUCKET).createSignedUrls(voices.map(v=>v.thumbnail_path),3600);
  if(!active||mediaError)return;
  setPortraits((images||[]).flatMap((image,index)=>image.signedUrl?[{url:image.signedUrl,name:voices[index].speaker_name}]:[]));
 })().catch(()=>{});return()=>{active=false;};},[]);
 return <section className="your-success-hero" aria-labelledby="your-success-title">
  <div className={`your-hero-media ${portraits.length?'has-voices':''}`}>{portraits.length?portraits.map((portrait,index)=><img key={portrait.url} src={portrait.url} alt={portrait.name} className={`your-portrait portrait-${index}`} fetchPriority={index<2?'high':'auto'}/>):<img className="your-hero-fallback" src="/quiet/ocean-poster.jpg" alt="Ocean waves reaching an open coastline" fetchPriority="high"/>}</div>
  <div className="your-hero-shade"/><div className="your-hero-copy"><p>YOUR Beautiful Success</p><h1 id="your-success-title">What do you want<br/>to make possible?</h1><p>Your ambition. Your choices.<br/>The difference they make.</p></div>
 </section>;
}
