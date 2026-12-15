import {useEffect,useRef,useState} from 'react';
import {safeWebUrl} from '../../lib/acknowledgements';
export default function AdminAcknowledgementPhoto({imageUrl,file,disabled,onFile,onUrl}:{imageUrl:string;file:File|null;disabled:boolean;onFile:(file:File|null)=>void;onUrl:(url:string)=>void}) {
 const [preview,setPreview]=useState('');const input=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(!file){setPreview('');if(input.current)input.current.value='';return;}const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url);},[file]);
 const src=preview||safeWebUrl(imageUrl);
 return <fieldset className="space-y-3 rounded-xl border border-white/10 p-4" disabled={disabled}><legend className="px-1 text-sm font-medium">Company photo</legend>
 {src&&<img src={src} alt="Submission photo preview" className="max-h-80 w-full object-contain"/>}
 <label className="block text-sm">Upload or replace photo<input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full" onChange={event=>{const next=event.target.files?.[0];if(next)onFile(next);}}/></label>
 <p className="text-xs text-zinc-400">Use a certificate handover photo, company photo or logo. JPG, PNG or WebP up to 20 MB. Large photos are resized without cropping. Your change is published when you save the submission.</p>
 <label className="block text-sm">Photo URL<input type="url" className="mt-1 w-full rounded border border-white/20 bg-transparent p-3" value={imageUrl} onChange={event=>{onFile(null);onUrl(event.target.value);}}/></label>
 {(src||file)&&<button type="button" className="min-h-11 underline" onClick={()=>{onFile(null);onUrl('');}}>Remove photo</button>}
 </fieldset>;
}
