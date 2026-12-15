import {useEffect} from 'react';
export function useUnsavedCmsChanges(dirty:boolean){useEffect(()=>{
 if(!dirty)return;
 const unload=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
 const navigate=(event:MouseEvent)=>{
  if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const link=(event.target as Element).closest?.('a[href]') as HTMLAnchorElement|null;
  if(!link||link.target==='_blank'||link.hasAttribute('download'))return;
  const target=new URL(link.href,location.href);if(target.pathname===location.pathname&&target.search===location.search)return;
  if(!window.confirm('Leave this editor and discard your unsaved changes?')){event.preventDefault();event.stopImmediatePropagation();}
 };
 window.addEventListener('beforeunload',unload);document.addEventListener('click',navigate,true);
 return()=>{window.removeEventListener('beforeunload',unload);document.removeEventListener('click',navigate,true);};
},[dirty]);}
