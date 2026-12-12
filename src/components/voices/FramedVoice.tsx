import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import frame from '../../assets/voices-frame.png';
import { useNearViewport } from '../../hooks/useNearViewport';
import { voiceMedia, type Voice } from '../../lib/voices';

export default function FramedVoice({voice,onOpen,autoPlay=false}:{voice:Voice;onOpen?:()=>void;autoPlay?:boolean}){
 const near=useNearViewport<HTMLDivElement>('250px'),video=useRef<HTMLVideoElement>(null);
 const [media,setMedia]=useState<{movie:string;poster:string}|null>(null),[playing,setPlaying]=useState(false),[error,setError]=useState('');
 const expiry=useRef(0),attemptedAutoPlay=useRef(false);
 useEffect(()=>{if(autoPlay&&media&&!attemptedAutoPlay.current){attemptedAutoPlay.current=true;const el=video.current;if(el)void el.play().catch(()=>{});}},[autoPlay,media]);
 const start=Number(voice.trim_start_seconds||0),end=voice.trim_end_seconds==null?Infinity:Number(voice.trim_end_seconds);
 function clamp(){const v=video.current;if(!v)return;if(v.currentTime<start)v.currentTime=start;if(v.currentTime>=end){v.pause();v.currentTime=start;}}
 useEffect(()=>{if(!playing||!Number.isFinite(end))return;let tick=0;const check=()=>{const v=video.current;if(!v||v.paused)return;if(v.currentTime>=end){v.pause();v.currentTime=start;return;}tick=requestAnimationFrame(check);};tick=requestAnimationFrame(check);return()=>cancelAnimationFrame(tick);},[playing,start,end]);
 const {id,movie_path,thumbnail_path}=voice;
 useEffect(()=>{if(!near.isNear)return;let live=true;void voiceMedia({id,movie_path,thumbnail_path,speaker_name:''}).then(value=>{if(live){setMedia(value);expiry.current=Date.now()+240000;}}).catch(e=>{if(live)setError(e.message);});return()=>{live=false;};},[near.isNear,id,movie_path,thumbnail_path]);
 useEffect(()=>{const el=near.ref.current;if(!el)return;const io=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)video.current?.pause();});io.observe(el);const hidden=()=>{if(document.hidden)video.current?.pause();};document.addEventListener('visibilitychange',hidden);return()=>{io.disconnect();document.removeEventListener('visibilitychange',hidden);};},[near.ref]);
 async function play(){if(onOpen){onOpen();return;}try{
  setError('');let value=media;
  if(!value||Date.now()>expiry.current){value=await voiceMedia(voice);setMedia(value);expiry.current=Date.now()+240000;if(video.current){video.current.src=value.movie;video.current.poster=value.poster;}}
  if(video.current&&(video.current.currentTime<start||video.current.currentTime>=end))video.current.currentTime=start;
  await video.current?.play();
 }catch{setError('This film could not play. Please try again.');}}
 return <article className="voice-card"><div className="voice-film" ref={near.ref}>
  <video ref={video} src={media?.movie} poster={media?.poster} controls={playing} playsInline preload="none" onLoadedMetadata={()=>{if(video.current)video.current.currentTime=start;}} onSeeking={clamp} onTimeUpdate={clamp} onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onError={()=>setError('This film is currently unavailable.')} />
  {!playing&&<>{voice.show_frame!==false&&<img className="voice-frame" src={frame} alt="" loading="lazy" width="1126" height="1397"/>}<button type="button" className="voice-play" aria-label={`Play ${voice.speaker_name}'s film`} onClick={()=>void play()} disabled={!media&&!error}><Play size={24}/></button></>}
 </div><h3>{voice.speaker_name}</h3>{error&&<p role="status">{error}</p>}</article>;
}
