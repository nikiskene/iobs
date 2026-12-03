import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAwardSiteContent } from '../../providers/AwardSiteContentProvider';
import { defaultLightDesign, parseLightDesign, type LightDesign } from '../../content/lightDesign';
import { supabase } from '../../lib/supabase';
export default function LightDesignAdmin() {
 const {get}=useAwardSiteContent();
 const row=get('light_design');
 const [draft,setDraft]=useState<LightDesign>(()=>parseLightDesign(row?.body));
 const [dirty,setDirty]=useState(false),[saving,setSaving]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{if(!dirty)setDraft(parseLightDesign(row?.body));},[row?.body,dirty]);
 const set=(key:keyof LightDesign,value:string)=>{setDirty(true);setDraft(current=>({...current,[key]:value}));setNotice('');};
 async function save(event:React.FormEvent) {
  event.preventDefault();setSaving(true);setNotice('');
  if(['logoUrl','headlineFontUrl','bodyFontUrl'].some(key=>draft[key as keyof LightDesign] && !/^https:\/\//i.test(draft[key as keyof LightDesign]))) {setNotice('Use HTTPS URLs for logos and fonts.');setSaving(false);return;}
  const {error}=await supabase.from('award_site_content').upsert({content_key:'light_design',locale:'en',section:'light_global',label:'Website design',headline:'Light design settings',body:JSON.stringify(draft),display_order:600,is_active:true,updated_at:new Date().toISOString()},{onConflict:'content_key,locale'});
  setSaving(false);
  if(error){setNotice(error.message);return;}
  setDirty(false);window.dispatchEvent(new Event('iobs:content-updated'));setNotice('Design settings saved.');
 }
 return <div><p className="light-eyebrow">Design system</p><h1 className="text-3xl font-semibold">A lighter Institute.</h1><p className="mt-3 max-w-2xl text-zinc-400">Manage the shared colours, logo and fonts. Homepage video and page content have their own CMS controls.</p>
 <form onSubmit={save} className="mt-8 max-w-3xl space-y-6"><div className="grid grid-cols-3 gap-4">{(['paper','ink','accent'] as const).map(key=><label key={key} className="flex flex-col gap-3 capitalize">{key}<input className="h-16 w-full cursor-pointer" type="color" value={draft[key]} onChange={event=>set(key,event.target.value)}/><span className="font-mono text-sm">{draft[key]}</span></label>)}</div>
 <div style={{background:draft.paper,color:draft.ink}} className="border border-white/10 p-8"><p style={{color:draft.accent}} className="text-sm uppercase tracking-widest">Institute of Beautiful Success</p><h2 className="mt-4 font-serif text-4xl">A different perspective.</h2><p className="mt-4">The more successful it becomes, the better the world becomes.</p></div>
 {([['logoUrl','Logo image URL'],['headlineFontUrl','Headline font URL (WOFF or WOFF2)'],['bodyFontUrl','Body font URL (WOFF or WOFF2)']] as const).map(([key,label])=><label key={key} className="block"><span className="mb-2 block text-sm">{label}</span><input type="url" className="w-full rounded-md border border-white/10 bg-white/5 px-4 py-3" placeholder="https://…" value={draft[key]} onChange={event=>set(key,event.target.value)}/></label>)}
 <p className="text-sm text-zinc-400">Leave a URL blank to use the included logo or fonts. Use a logo suitable for a light background.</p><div className="flex flex-wrap gap-4"><button className="light-button" type="submit" disabled={saving}>{saving?'Saving…':'Save design'}</button><button type="button" className="light-link" onClick={()=>{setDraft({...defaultLightDesign});setDirty(true);}}>Use default design</button></div>{notice&&<p role="status">{notice}</p>}</form>
 <div className="mt-12 flex flex-wrap gap-6"><Link className="light-link" to="/admin/content/site-copy?section=light_home">Homepage content and video</Link><Link className="light-link" to="/admin/settings/legacy-design">Existing service settings</Link></div></div>;
}
