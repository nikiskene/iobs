import { useEffect, useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { movieName, saveVoiceEdit, VOICE_BUCKET, type VoiceEdit, type SignedVoiceWaiver } from '../../lib/voices';
import WaiverPicker from './WaiverPicker';
import VoiceClipEditor from './VoiceClipEditor';

type Item={edit?:VoiceEdit;key:string;file:File;name:string;waiver:SignedVoiceWaiver|null;confirmed:boolean;state:'ready'|'uploading'|'draft'|'pending'|'error';message:string;remoteId?:string;remoteOwner?:string;uploadedMovie?:boolean;uploadedPoster?:boolean;duration?:number;still?:Blob;stillUrl?:string;movieUrl:string;playing?:boolean};
export default function AdminVoiceUploads({onUploaded}:{onUploaded:()=>void}){
 const {user}=useAuth();const input=useRef<HTMLInputElement>(null),itemsRef=useRef<Item[]>([]),busyRef=useRef(false),mounted=useRef(true);
 const [items,setItems]=useState<Item[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{itemsRef.current=items;},[items]);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;itemsRef.current.forEach(item=>{URL.revokeObjectURL(item.movieUrl);if(item.stillUrl)URL.revokeObjectURL(item.stillUrl);});};},[]);
 function patch(key:string,change:Partial<Item>){setItems(current=>current.map(item=>item.key===key?{...item,...change}:item));}
 function add(files:FileList|null){if(!files||busyRef.current)return;setError('');const additions:Item[]=[];for(const file of Array.from(files)){try{movieName(file.type,file.name);if(file.size>100000000)throw new Error(`${file.name}: choose a file smaller than 100 MB.`);additions.push({key:crypto.randomUUID(),file,name:file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').slice(0,120),waiver:null,confirmed:false,state:'ready',message:'',movieUrl:URL.createObjectURL(file)});}catch(e){setError((e as Error).message);}}setItems(current=>[...current,...additions]);}
 function remove(item:Item){if(busyRef.current)return;URL.revokeObjectURL(item.movieUrl);if(item.stillUrl)URL.revokeObjectURL(item.stillUrl);setItems(current=>current.filter(row=>row.key!==item.key));}
 async function upload(item:Item){
  if(!user||!item.still||!item.duration)throw new Error('Wait for the film preview and still image.');
  if(!item.name.trim())throw new Error('Enter the speaker’s name.');
  if(item.waiver&&!item.confirmed)throw new Error('Confirm that the selected waiver belongs to the speaker in this clip.');
  patch(item.key,{state:'uploading',message:'Preparing private upload…'});
  const id=item.remoteId||crypto.randomUUID(),owner=item.remoteOwner||user.id,movie=movieName(item.file.type,item.file.name),prefix=`${owner}/${id}`;
  if(!item.remoteId){const created=await supabase.rpc('create_admin_web_voice',{p_id:id,p_name:item.name.trim(),p_movie:movie,p_duration:item.duration});if(created.error)throw created.error;patch(item.key,{remoteId:id,remoteOwner:owner});}
  const ensure=async(path:string,body:Blob,type:string)=>{const result=await supabase.storage.from(VOICE_BUCKET).upload(path,body,{contentType:type,upsert:false});if(!result.error)return;const existing=await supabase.storage.from(VOICE_BUCKET).list(prefix);if(existing.error||!existing.data.some(file=>`${prefix}/${file.name}`===path))throw result.error;};
  patch(item.key,{message:'Uploading film…'});if(!item.uploadedMovie){await ensure(`${prefix}/${movie}`,item.file,movie==='movie.webm'?'video/webm':movie==='movie.mov'?'video/quicktime':'video/mp4');patch(item.key,{uploadedMovie:true});}
  patch(item.key,{message:'Uploading still image…'});if(!item.uploadedPoster){await ensure(`${prefix}/thumbnail.jpg`,item.still,'image/jpeg');patch(item.key,{uploadedPoster:true});}
  if(item.edit)await saveVoiceEdit(id,item.edit);
  if(item.waiver){const linked=await supabase.rpc('link_web_voice_waiver',{p_id:id,p_waiver:item.waiver.id});if(linked.error)throw linked.error;const queued=await supabase.rpc('submit_web_voice',{p_id:id});if(queued.error)throw queued.error;patch(item.key,{state:'pending',name:item.waiver.full_name,message:'Uploaded with linked waiver · awaiting your review and approval.'});}
  else patch(item.key,{state:'draft',message:'Uploaded as a private draft. Link a signed waiver or record an admin publication basis in the review list to continue.'});
 }
 async function uploadAll(){if(busyRef.current)return;busyRef.current=true;setBusy(true);setError('');try{for(const item of itemsRef.current.filter(item=>item.state==='ready'||item.state==='error')){if(!mounted.current)break;try{await upload(item);}catch(e){if(mounted.current)patch(item.key,{state:'error',message:(e as Error).message});}}}finally{busyRef.current=false;if(mounted.current){setBusy(false);onUploaded();}}}
 return <section className="voice-admin-upload" aria-labelledby="voice-upload-title"><div className="voice-upload-heading"><div><h2 id="voice-upload-title">Upload recorded clips</h2><p>Select one or several clips. Link an existing signed waiver, or save a private draft and record another publication basis in the review list. Nothing publishes until you approve it.</p><p className="voice-help">MP4, WebM or MOV · up to 100 MB per clip. The one-minute public recording limit does not apply to admin imports.</p></div><button type="button" className="voice-primary" disabled={busy} onClick={()=>input.current?.click()}><Upload size={17}/> Choose clips</button></div><input ref={input} type="file" multiple accept="video/mp4,video/webm,video/quicktime,.mp4,.mov,.webm" hidden onChange={event=>{add(event.target.files);event.target.value='';}}/>
 {error&&<p role="alert" className="voice-error">{error}</p>}
 <div className="voice-import-list">{items.map(item=><article key={item.key} className="voice-import-card"><div><VoiceClipEditor src={item.movieUrl} onPending={()=>patch(item.key,{still:undefined})} disabled={busy||!['ready','error'].includes(item.state)} onChange={(edit,blob,duration)=>patch(item.key,{edit,still:blob,duration})}/></div><div><h3>{item.file.name}</h3><label>Speaker’s name<input value={item.name} maxLength={120} disabled={busy||!!item.remoteId||['draft','pending'].includes(item.state)} onChange={event=>patch(item.key,{name:event.target.value})}/></label><p className="voice-help">The linked waiver’s signed name will be used in the public gallery.</p><WaiverPicker value={item.waiver} disabled={busy||['draft','pending'].includes(item.state)} onChange={waiver=>patch(item.key,{waiver,confirmed:false})}/>{item.waiver&&<label className="voice-consent"><input type="checkbox" checked={item.confirmed} disabled={busy||['draft','pending'].includes(item.state)} onChange={event=>patch(item.key,{confirmed:event.target.checked})}/>I checked that this is the speaker’s signed waiver and that it covers this clip.</label>}<p role="status">{item.message||'Ready for private upload.'}</p>{!item.remoteId&&<button type="button" disabled={busy} onClick={()=>remove(item)}>Remove from queue</button>}</div></article>)}</div>
 {!!items.filter(item=>['ready','error'].includes(item.state)).length&&<button type="button" className="voice-primary" disabled={busy} onClick={()=>void uploadAll()}>{busy?'Uploading clips…':'Upload queued clips privately'}</button>}
 </section>;
}
