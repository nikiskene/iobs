const UPDATE_KEY='iobs:cms-update';
export function notifyCmsUpdate(){window.dispatchEvent(new Event('iobs:content-updated'));try{localStorage.setItem(UPDATE_KEY,`${Date.now()}-${Math.random()}`);}catch{/* Same-tab refresh still works. */}}
export function listenForCmsUpdates(refresh:()=>void){
 const visible=()=>{if(document.visibilityState==='visible')refresh();};
 const storage=(event:StorageEvent)=>{if(event.key===UPDATE_KEY)refresh();};
 window.addEventListener('iobs:content-updated',refresh);window.addEventListener('focus',visible);window.addEventListener('pageshow',visible);window.addEventListener('storage',storage);document.addEventListener('visibilitychange',visible);
 return()=>{window.removeEventListener('iobs:content-updated',refresh);window.removeEventListener('focus',visible);window.removeEventListener('pageshow',visible);window.removeEventListener('storage',storage);document.removeEventListener('visibilitychange',visible);};
}
