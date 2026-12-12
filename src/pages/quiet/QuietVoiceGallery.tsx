import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { Voice } from '../../lib/voices';
import { X } from 'lucide-react';
const FramedVoice=lazy(()=>import('../../components/voices/FramedVoice'));
export default function QuietVoiceGallery({voices}:{voices:Voice[]}){
 const [mobile,setMobile]=useState(()=>typeof window!=='undefined'&&window.matchMedia('(max-width:760px)').matches);
 const [active,setActive]=useState<Voice|null>(null);const dialog=useRef<HTMLDialogElement>(null),opener=useRef<HTMLElement|null>(null);
 useEffect(()=>{const media=window.matchMedia('(max-width:760px)');const update=()=>setMobile(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 useEffect(()=>{if(!active)return;const el=dialog.current;if(!el)return;const y=window.scrollY,oldOverflow=document.body.style.overflow;document.body.style.overflow='hidden';el.showModal();return()=>{el.close();document.body.style.overflow=oldOverflow;window.scrollTo(0,y);opener.current?.focus({preventScroll:true});};},[active]);
 return <><div className="quiet-voices-grid" aria-label="Approved perspectives"><Suspense fallback={<p role="status">Loading films…</p>}>{voices.map(film=><FramedVoice key={film.id} voice={film} onOpen={mobile?()=>{opener.current=document.activeElement as HTMLElement;setActive(film);}:undefined}/>)}</Suspense></div>{active&&<dialog ref={dialog} className="quiet-film-dialog" aria-labelledby="quiet-film-title" onCancel={event=>{event.preventDefault();setActive(null);}} onClick={event=>{if(event.target===event.currentTarget)setActive(null);}}><div className="quiet-film-dialog-header"><h2 id="quiet-film-title">{active.speaker_name}</h2><button type="button" autoFocus aria-label="Close film" onClick={()=>setActive(null)}><X size={21}/></button></div><Suspense fallback={<p role="status">Loading film…</p>}><FramedVoice voice={active} autoPlay/></Suspense></dialog>}</>;
}
