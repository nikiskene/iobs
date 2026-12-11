import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Square, Upload } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { frameFromVideo, movieName, VOICE_BUCKET } from '../../lib/voices';
import frame from '../../assets/voices-frame.png';

type Release={version:string;legal_text:string};
export default function VoiceRecorder({onSubmitted}:{onSubmitted:()=>void}){
 const {user,profile}=useAuth();
 const camera=useRef<HTMLVideoElement>(null),preview=useRef<HTMLVideoElement>(null),stream=useRef<MediaStream|null>(null),recorder=useRef<MediaRecorder|null>(null),timer=useRef<ReturnType<typeof setInterval>>(),start=useRef(0),knownDuration=useRef(0),file=useRef<HTMLInputElement>(null),alive=useRef(true);
 const [phase,setPhase]=useState<'idle'|'camera'|'recording'|'preview'|'submitting'|'done'>('idle');
 const [clip,setClip]=useState<Blob|null>(null),[url,setUrl]=useState(''),[name,setName]=useState(''),[filename,setFilename]=useState(''),[seconds,setSeconds]=useState(0),[poster,setPoster]=useState<Blob|null>(null),[playing,setPlaying]=useState(false),[error,setError]=useState(''),[progress,setProgress]=useState(''),[release,setRelease]=useState<Release|null>(null),[consent,setConsent]=useState(false);
 useEffect(()=>{setName(current=>current||profile?.full_name||'');},[profile]);
 useEffect(()=>{let live=true;void supabase.from('app_media_release_versions').select('version,legal_text').eq('active',true).single().then(({data,error})=>{if(live){if(error)setError('The media release is unavailable. Please try again later.');else setRelease(data);}});return()=>{live=false;};},[]);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;clearInterval(timer.current);if(recorder.current?.state==='recording')recorder.current.stop();stream.current?.getTracks().forEach(track=>track.stop());};},[]);
 useEffect(()=>{if(!clip){setUrl('');return;}const value=URL.createObjectURL(clip);setUrl(value);return()=>URL.revokeObjectURL(value);},[clip]);
 useEffect(()=>{if(phase==='camera'&&camera.current&&stream.current){camera.current.srcObject=stream.current;void camera.current.play().catch(()=>{});}},[phase]);
 function closeCamera(){stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;}
 async function enableCamera(){try{setError('');if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw new Error('Recording is unavailable in this browser. You can upload a video instead.');stream.current=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:720},height:{ideal:900}},audio:true});if(!alive.current){closeCamera();return;}setPhase('camera');}catch(e){setError(e instanceof Error&&e.name==='NotAllowedError'?'Camera access was declined. Allow camera and microphone access, or upload a video.':e instanceof Error?e.message:'The camera could not be opened.');}}
 function stop(){clearInterval(timer.current);if(recorder.current?.state==='recording')recorder.current.stop();}
 function record(){try{setError('');const media=stream.current;if(!media)return;const mime=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(type=>MediaRecorder.isTypeSupported(type));if(!mime)throw new Error('This browser cannot record a supported format. Please upload a video.');const r=new MediaRecorder(media,{mimeType:mime,videoBitsPerSecond:1800000});recorder.current=r;const parts:Blob[]=[];let size=0;r.ondataavailable=event=>{if(event.data.size){parts.push(event.data);size+=event.data.size;if(size>95000000)stop();}};r.onerror=()=>{stop();setError('Recording stopped unexpectedly. Review the clip or try again.');};r.onstop=()=>{closeCamera();if(!alive.current)return;knownDuration.current=Math.min(60,(performance.now()-start.current)/1000);const blob=new Blob(parts,{type:r.mimeType});setClip(blob);setFilename('');setPoster(null);setPhase('preview');};start.current=performance.now();setSeconds(0);setPhase('recording');r.start(500);timer.current=setInterval(()=>{const elapsed=(performance.now()-start.current)/1000;setSeconds(Math.min(60,Math.floor(elapsed)));if(elapsed>=60)stop();},200);}catch(e){setError(e instanceof Error?e.message:'Recording failed.');}}
 function choose(selected:File|undefined){if(!selected)return;try{movieName(selected.type,selected.name);if(selected.size>100000000)throw new Error('Please choose a video smaller than 100 MB.');closeCamera();setError('');knownDuration.current=0;setClip(selected);setFilename(selected.name);setPoster(null);setPhase('preview');}catch(e){setError((e as Error).message);}}
 async function still(){try{if(preview.current)setPoster(await frameFromVideo(preview.current));}catch(e){setError((e as Error).message);}}
 async function submit(){if(!user||!clip||!release||!consent||!preview.current)return;setError('');try{
  const duration=knownDuration.current||preview.current.duration;
  if(!Number.isFinite(duration)||duration<=0||duration>60.5)throw new Error('Please use a clip of up to 60 seconds.');
  const thumbnail=poster||await frameFromVideo(preview.current),movie=movieName(clip.type,filename);setPhase('submitting');setProgress('Preparing your private submission…');
  const accepted=await supabase.rpc('accept_app_media_release',{p_version:release.version});if(accepted.error)throw accepted.error;
  const id=crypto.randomUUID();const created=await supabase.rpc('create_web_voice',{p_id:id,p_name:name.trim(),p_movie:movie,p_duration:duration,p_version:release.version});if(created.error)throw created.error;
  const prefix=`${user.id}/${id}`;setProgress('Uploading your film…');
  const uploaded=await supabase.storage.from(VOICE_BUCKET).upload(`${prefix}/${movie}`,clip,{contentType:movie==='movie.webm'?'video/webm':movie==='movie.mov'?'video/quicktime':'video/mp4',upsert:false});if(uploaded.error)throw uploaded.error;
  setProgress('Uploading its still image…');const image=await supabase.storage.from(VOICE_BUCKET).upload(`${prefix}/thumbnail.jpg`,thumbnail,{contentType:'image/jpeg',upsert:false});if(image.error)throw image.error;
  const queued=await supabase.rpc('submit_web_voice',{p_id:id});if(queued.error)throw queued.error;
  setPhase('done');onSubmitted();
 }catch(e){setError(e instanceof Error?e.message:'The upload could not finish. Please try again.');setPhase('preview');}}
 return <section className="voice-recorder" id="record" aria-labelledby="voice-record-title"><div className="voice-recorder-copy"><p className="voice-eyebrow">Add your voice</p><h2 id="voice-record-title">What is your definition<br/>of Beautiful Success?</h2><p>One person. One perspective. Up to one minute, in your own words.</p><p>Your film stays private until an administrator reviews and approves it.</p></div><div className="voice-studio">
  {phase==='done'?<div className="voice-notice" role="status"><h3>Thank you for sharing your perspective.</h3><p>Your film has been submitted for admin review. It will appear here only after approval.</p><button type="button" onClick={()=>{setClip(null);setPhase('idle');setConsent(false);}}>Record another perspective</button></div>:<>
  <div className="voice-capture">
   {(phase==='camera'||phase==='recording')?<video ref={camera} autoPlay muted playsInline className="voice-camera"/>:url?<video ref={preview} src={url} controls playsInline onLoadedData={()=>void still()} onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)} onLoadedMetadata={()=>{if(!knownDuration.current&&preview.current&&Number.isFinite(preview.current.duration)&&preview.current.duration>60.5)setError('This clip is longer than 60 seconds. Please choose a shorter one.');}}/>:<div className="voice-empty"><Camera size={34}/><p>A minute can change<br/>a perspective.</p></div>}
   {!playing&&phase!=='recording'&&<img src={frame} alt="" className="voice-frame" width="1126" height="1397"/>}
   {phase==='recording'&&<span className="voice-recording" role="status">Recording · {seconds}s / 60s</span>}
  </div>
  <div className="voice-tools">
   {phase==='idle'&&<><button type="button" className="voice-primary" onClick={()=>void enableCamera()}><Camera size={17}/> Open camera</button><button type="button" onClick={()=>file.current?.click()}><Upload size={17}/> Upload a video</button></>}
   {phase==='camera'&&<><button type="button" className="voice-primary" onClick={record}>Start recording</button><button type="button" onClick={()=>{closeCamera();setPhase('idle');}}>Cancel</button></>}
   {phase==='recording'&&<button type="button" className="voice-primary" onClick={stop}><Square size={16}/> Stop recording</button>}
   {phase==='preview'&&<><button type="button" onClick={()=>void still()} disabled={!url}>Use current frame as still</button><button type="button" onClick={()=>{setClip(null);setPhase('idle');setPlaying(false);setPoster(null);}}>Choose another video</button>{poster&&<span className="voice-still-ready">Still image ready</span>}</>}
  </div><input ref={file} type="file" accept="video/mp4,video/webm,video/quicktime,.mov,.webm,.mp4" hidden onChange={event=>{choose(event.target.files?.[0]);event.target.value='';}}/>
  {phase==='preview'&&<div className="voice-submit"><label>Your name<input value={name} onChange={event=>setName(event.target.value)} maxLength={120} autoComplete="name"/></label>
   {release&&<details className="voice-release"><summary>Read the media release</summary><p>{release.legal_text}</p></details>}
   <label className="voice-consent"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/>I am the person in this film. I have read and accept the media release, and agree to publication after admin approval.</label>
   {!user?<p><Link target="_blank" rel="noopener" to="/login?returnTo=%2Fvoices%23record" className="voice-link">Sign in to submit your film</Link>. Keep this page open while signing in using a separate tab so your draft stays here.</p>:<button type="button" className="voice-primary" disabled={!name.trim()||!consent||!release||!poster} onClick={()=>void submit()}>Submit for admin approval</button>}
  </div>}
  {phase==='submitting'&&<p role="status">{progress} Please keep this page open.</p>}
  </>}
  {error&&<p className="voice-error" role="alert">{error}</p>}
 </div></section>;
}
