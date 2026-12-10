import { useEffect, useRef, useState } from 'react';
import { heroMedia } from './heroMedia';

/** Both hero and lens use this exact source and playback policy. */
export default function SceneFilm({enabled,motionless,mobile}:{enabled:boolean;motionless:boolean;mobile:boolean}){
 const host=useRef<HTMLDivElement>(null),video=useRef<HTMLVideoElement>(null);
 const [failed,setFailed]=useState(false),[near,setNear]=useState(false);
 useEffect(()=>{const el=host.current;if(!el)return;const io=new IntersectionObserver(([entry])=>setNear(entry.isIntersecting),{rootMargin:'200px'});io.observe(el);return()=>io.disconnect();},[]);
 const source=mobile?heroMedia.mobile:heroMedia.desktop;
 useEffect(()=>{setFailed(false);},[source]);
 useEffect(()=>{
  const clip=video.current;if(!clip)return;
  let visible=false,frozen=false;
  const update=()=>{if(enabled&&!motionless&&visible&&!frozen&&!document.hidden)void clip.play().catch(()=>{});else clip.pause();};
  const freeze=(event:Event)=>{frozen=Boolean((event as CustomEvent<boolean>).detail);update();};
  const section=host.current?.closest('section');section?.addEventListener('iobs:scene-freeze',freeze);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();});io.observe(clip);
  document.addEventListener('visibilitychange',update);update();
  return()=>{io.disconnect();section?.removeEventListener('iobs:scene-freeze',freeze);document.removeEventListener('visibilitychange',update);clip.pause();};
 },[enabled,motionless,source,failed,near]);
 return <div ref={host} className="b-scene-film" aria-hidden="true"><img src={heroMedia.poster} alt=""/>{enabled&&near&&!motionless&&!failed&&<video ref={video} src={source} poster={heroMedia.poster} muted loop playsInline preload="none" onError={()=>setFailed(true)}/>}</div>;
}
