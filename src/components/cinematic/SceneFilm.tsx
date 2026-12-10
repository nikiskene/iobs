import { useEffect, useRef, useState } from 'react';
import type Hls from 'hls.js';
import { heroMedia } from './heroMedia';
import { createFilmLoop } from './filmLoop';

/** Both hero and lens share adaptive streaming and the same overlapping loop. */
export default function SceneFilm({enabled,motionless,mobile}:{enabled:boolean;motionless:boolean;mobile:boolean}) {
 const host=useRef<HTMLDivElement>(null),clips=useRef<(HTMLVideoElement|null)[]>([]);
 const [failed,setFailed]=useState(false),[near,setNear]=useState(false);
 useEffect(()=>{
  const el=host.current;if(!el)return;
  const io=new IntersectionObserver(([entry])=>setNear(entry.isIntersecting),{rootMargin:'200px'});
  io.observe(el);return()=>io.disconnect();
 },[]);
 const mounted=enabled&&near&&!motionless&&!failed;
 const source=mobile?heroMedia.mobile:heroMedia.desktop;
 useEffect(()=>{
  if(!mounted)return;
  const first=clips.current[0],second=clips.current[1],element=host.current;
  if(!first||!second||!element)return;
  const videos=[first,second] as const,loop=createFilmLoop(videos);
  let disposed=false,visible=false,frozen=false,frame=0;
  const players:Hls[]=[];
  const tick=()=>{loop.tick();frame=requestAnimationFrame(tick);};
  const update=()=>{
   cancelAnimationFrame(frame);
   const running=visible&&!frozen&&!document.hidden;
   loop.setRunning(running);
   if(running)frame=requestAnimationFrame(tick);
  };
  const ready=()=>update();
  const freeze=(event:Event)=>{frozen=Boolean((event as CustomEvent<boolean>).detail);update();};
  const section=element.closest('section');section?.addEventListener('iobs:scene-freeze',freeze);
  const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();});io.observe(element);
  document.addEventListener('visibilitychange',update);
  videos.forEach(clip=>clip.addEventListener('canplay',ready));
  const attach=async()=>{
   if(first.canPlayType('application/vnd.apple.mpegurl')) {
    videos.forEach(clip=>{clip.src=source;clip.load();});return;
   }
   const {default:Hls}=await import('hls.js');if(disposed)return;
   if(!Hls.isSupported()){setFailed(true);return;}
   videos.forEach(clip=>{
    const hls=new Hls({capLevelToPlayerSize:true,maxBufferLength:6,maxMaxBufferLength:12,backBufferLength:0,startLevel:mobile?0:-1});
    players.push(hls);
    hls.on(Hls.Events.ERROR,(_event,data)=>{if(data.fatal&&!disposed)setFailed(true);});
    hls.loadSource(source);hls.attachMedia(clip);
   });
  };
  void attach().catch(()=>{if(!disposed)setFailed(true);});
  return()=>{
   disposed=true;cancelAnimationFrame(frame);loop.dispose();io.disconnect();
   players.forEach(player=>player.destroy());
   section?.removeEventListener('iobs:scene-freeze',freeze);document.removeEventListener('visibilitychange',update);
   videos.forEach(clip=>{clip.removeEventListener('canplay',ready);clip.removeAttribute('src');clip.load();});
  };
 },[mounted,source,mobile]);
 return <div ref={host} className="b-scene-film" aria-hidden="true"><img src={heroMedia.poster} alt=""/>{mounted&&[0,1].map(index=><video key={index} ref={node=>{clips.current[index]=node;}} crossOrigin="anonymous" muted playsInline preload="auto" disablePictureInPicture style={{opacity:index===0?1:0,zIndex:0}} onError={()=>setFailed(true)}/>)}</div>;
}
