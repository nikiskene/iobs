import {principlesCube} from '../../components/homepage/HomepageFeature';
import {useUnsavedCmsChanges} from '../../hooks/useUnsavedCmsChanges';
import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {Link,useSearchParams} from 'react-router-dom';
import {ArrowDown,ArrowUp,ExternalLink,Save} from 'lucide-react';
import {homepageEntries,homepageEntryMap,homeSections,homeOrderKey,homeSectionOrder,type HomeEntry,type HomeField} from '../../content/homepageSchema';
import {HomepageEntryPreview,safeHomeDestination} from '../../components/homepage/HomepageBlocks';
import {type AwardSiteContent} from '../../providers/AwardSiteContentProvider';
import {supabase} from '../../lib/supabase';
import {publicationMarker} from '../../lib/cmsPublication';
import {notifyCmsUpdate} from '../../lib/cmsUpdates';
import '../scroll/scrollPreview.css';
import './homepageAdmin.css';
const snippet=(row:AwardSiteContent)=>[row.headline,row.subheadline,row.body].filter(Boolean).join(' · ').replace(/[#*\n]/g,' ').slice(0,170);
export default function HomepageAdmin({area}:{area?:string}){
 const catalog=useMemo(()=>area?homepageEntries.filter(item=>item.group===area):homepageEntries,[area]);
 const groups=[...new Set(catalog.map(item=>item.group))];
 const [params,setParams]=useSearchParams();const requested=params.get('entry');
 const entry=catalog.find(item=>item.key===requested)||catalog[0];
 const principlesPage=entry.group==='Principles page';
 const chaptersPage=entry.group==='Chapters page';
 const pagePath=chaptersPage?'/chapters':principlesPage?'/principles':'/';
 const pageName=chaptersPage?'Chapters':principlesPage?'Principles':'Homepage';
 const areaLink=chaptersPage?`/chapters#${entry.anchor}`:principlesPage?`/principles#${entry.kind==='ray'?'ray-'+entry.key.split('_').pop():entry.key.replace(/^light_question_|^light_home_reading_/,'')}`:`/#${entry.anchor}`;
 const [stored,setStored]=useState<Map<string,AwardSiteContent>>(new Map()),[loading,setLoading]=useState(true),[error,setError]=useState('');
 const [filter,setFilter]=useState(()=>requested==='light_home_territory'?'The Institute':''),[search,setSearch]=useState('');
 const load=useCallback(async()=>{setLoading(true);const {data,error}=await supabase.from('award_site_content').select('*').eq('locale','en').order('display_order');if(error)setError(error.message);else setStored(new Map((data as AwardSiteContent[]).map(row=>[row.content_key,row.content_key==='light_home_image_principles'&&row.media_url===null?{...row,media_url:principlesCube}:row])));setLoading(false);},[]);
 useEffect(()=>{void load();},[load]);
 const published=stored.get(entry.key)||entry.row;
 const [draft,setDraft]=useState<AwardSiteContent>(published),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [file,setFile]=useState<File|null>(null),[objectUrl,setObjectUrl]=useState(''),[fullPreview,setFullPreview]=useState(false),[desktop,setDesktop]=useState(false);
 const frame=useRef<HTMLIFrameElement>(null);const previousEntry=useRef(entry.key);
 useEffect(()=>{if(previousEntry.current!==entry.key){previousEntry.current=entry.key;setDraft(stored.get(entry.key)||entry.row);setDirty(false);setFile(null);setNotice('');setError('');}},[entry,stored]);
 useEffect(()=>{if(!file){setObjectUrl('');return;}const url=URL.createObjectURL(file);setObjectUrl(url);return()=>URL.revokeObjectURL(url);},[file]);
 useEffect(()=>{if(!dirty&&!loading)setDraft(stored.get(entry.key)||entry.row);},[stored,entry,dirty,loading]);
 useUnsavedCmsChanges(dirty);
 const previewRow=useMemo(()=>({...draft,section:entry.row.section,media_url:objectUrl||draft.media_url}),[draft,objectUrl,entry.row.section]);
 const sendPreview=useCallback(()=>frame.current?.contentWindow?.postMessage({type:'iobs:homepage-preview',row:previewRow},window.location.origin),[previewRow]);
 useEffect(()=>{if(fullPreview)sendPreview();},[fullPreview,sendPreview]);
 useEffect(()=>{const ready=(event:MessageEvent)=>{if(event.origin===window.location.origin&&event.source===frame.current?.contentWindow&&event.data?.type==='iobs:homepage-preview-ready')sendPreview();};window.addEventListener('message',ready);return()=>window.removeEventListener('message',ready);},[sendPreview]);
 const set=(field:HomeField,value:string)=>{setDraft(current=>({...current,[field]:value||null}));setDirty(true);setNotice('');};
 function choose(next:HomeEntry){if(busy)return;if(dirty&&!window.confirm('Discard the unsaved changes to this block?'))return;setDirty(false);setFile(null);setNotice('');setError('');setDraft(stored.get(next.key)||next.row);setParams({entry:next.key});}
 async function save(){
  setBusy(true);setError('');setNotice('');
  try{
   let payload:AwardSiteContent={content_key:entry.key,locale:'en',section:entry.row.section,label:draft.label,headline:draft.headline,subheadline:draft.subheadline,body:draft.body,media_url:draft.media_url,media_path:draft.media_path,display_order:draft.display_order,is_active:draft.is_active};
   if(entry.kind==='milestone'&&(!/^\d{4}$/.test(payload.label||'')||!Number.isInteger(payload.display_order)))throw new Error('Use a four-digit year and a whole-number display position.');
   if(entry.kind==='action'&&!safeHomeDestination(payload.subheadline))throw new Error('Use a relative page path, an anchor, or an http/https destination.');
   if(entry.kind==='hero'&&[payload.media_url,payload.media_path].some(url=>url&&!/^https:\/\//i.test(url)))throw new Error('Use HTTPS URLs for the film and poster.');
   if(file){
    if(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)||file.size>12*1024*1024)throw new Error('Choose a JPG, PNG, WebP or AVIF image up to 12 MB.');
    setNotice('Uploading image…');const extension=file.type==='image/jpeg'?'jpg':file.type.split('/')[1];const path=`${entry.key}/${crypto.randomUUID()}.${extension}`;
    const {error}=await supabase.storage.from('homepage-images').upload(path,file,{contentType:file.type,cacheControl:'31536000'});if(error)throw new Error(error.message);
    payload={...payload,media_url:supabase.storage.from('homepage-images').getPublicUrl(path).data.publicUrl,media_path:path};
   }
   if(entry.kind==='image'&&payload.media_url&&!/^https:\/\//i.test(payload.media_url))throw new Error('Use an HTTPS image URL.');
   setNotice('Saving…');const {error}=await supabase.from('award_site_content').upsert([{...payload,updated_at:new Date().toISOString()},publicationMarker(payload,'en')],{onConflict:'content_key,locale'});if(error)throw new Error(error.message);
   setStored(current=>new Map(current).set(entry.key,payload));setDraft(payload);setFile(null);setDirty(false);notifyCmsUpdate();setNotice('Saved. This block is now published.');
  }catch(error){setError(error instanceof Error?error.message:'The change could not be saved.');setNotice('');}finally{setBusy(false);}
 }
 async function move(direction:number){
  const ordered=[...homeSections].sort((a,b)=>homeSectionOrder(a[1],key=>stored.get(key))-homeSectionOrder(b[1],key=>stored.get(key)));
  const position=ordered.findIndex(([,key])=>key===entry.key),next=ordered[position+direction];if(!next||dirty||busy)return;
  const keys=ordered.map(([,key])=>key);[keys[position],keys[position+direction]]=[keys[position+direction],keys[position]];
  const rows=keys.map((key,index)=>({...homepageEntryMap.get(key)!.row,content_key:homeOrderKey(key),section:'homepage_order',label:null,headline:null,subheadline:null,body:null,media_url:null,media_path:null,display_order:index*10}));
  setBusy(true);setError('');const {error}=await supabase.from('award_site_content').upsert(rows,{onConflict:'content_key,locale'});setBusy(false);if(error){setError(error.message);return;}setStored(current=>{const updated=new Map(current);rows.forEach(row=>updated.set(row.content_key,row));return updated;});notifyCmsUpdate();setNotice('Section order saved.');
 }
 const visible=catalog.filter(item=>(!filter||item.group===filter)&&(!search||[item.title,snippet(stored.get(item.key)||item.row)].join(' ').toLowerCase().includes(search.toLowerCase())));
 return <div className="home-cms">
  <header className="home-cms-header"><div><p className="home-cms-eyebrow">Current website · {pageName}</p><h1>Edit the page people see.</h1><p>Choose a block, edit its full content, and see the result before saving.</p></div><Link to={pagePath} target="_blank">Open {pageName.toLowerCase()} <ExternalLink size={15}/></Link></header>
  <div className="home-cms-collections"><Link to="/admin/content/chapters">Chapter manifesto ↗</Link><Link to="/admin/content/acknowledgements">Acknowledgement photos & stories ↗</Link><Link to="/admin/members/chapters">Chapter photos & details ↗</Link><Link to="/admin/content/voices">Voices & films ↗</Link><Link to="/admin/settings/design">Logo, fonts & colours ↗</Link><Link to="/admin/content/site-copy?view=archive">Previous versions archive ↗</Link></div>
  {loading?<p role="status">Loading current content…</p>:<div className="home-cms-workspace">
   <aside className="home-cms-index"><label>Find content<input aria-label={`Find ${pageName.toLowerCase()} content`} value={search} onChange={event=>setSearch(event.target.value)} placeholder="Search the actual text…"/></label><select aria-label={`${pageName} area`} value={filter} onChange={event=>setFilter(event.target.value)}><option value="">All areas</option>{groups.map(group=><option key={group}>{group}</option>)}</select><nav aria-label={`${pageName} content blocks`}>{visible.map(item=>{const row=stored.get(item.key)||item.row;return <button key={item.key} aria-current={entry.key===item.key?'true':undefined} onClick={()=>choose(item)}><small>{item.group}{!row.is_active?' · Hidden':''}</small><strong>{item.title}</strong><span>{item.kind==='image'?(row.media_url?'Image uploaded':'No image yet'):snippet(row)}</span>{item.kind==='image'&&row.media_url&&<img src={row.media_url} alt="" loading="lazy"/>}</button>;})}</nav></aside>
   <div className="home-cms-editor"><div className="home-cms-savebar"><div><h2>{entry.title}</h2><span>{dirty?'Unsaved changes':'Published content'} · English</span></div><button disabled={busy||!dirty} onClick={()=>void save()}><Save size={16}/>{busy?'Saving…':'Save changes'}</button></div>
    {error&&<p className="home-cms-error" role="alert">{error}</p>}{notice&&<p className="home-cms-notice" role="status">{notice}</p>}
    <div className="home-cms-fields">{Object.entries(entry.fields).map(([field,label])=>entry.kind==='image'&&field==='media_url'?<div key={field} className="home-cms-photo-fields"><label>Upload a photo<input aria-label="Upload homepage photo" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy} onChange={event=>{const photo=event.target.files?.[0];if(photo){setFile(photo);setDirty(true);setNotice('Photo selected. Save changes to publish it.');}}}/></label><p>JPG, PNG, WebP or AVIF, up to 12 MB. The full composition is preserved.</p><label>Or use an image URL<input aria-label="Homepage image URL" value={draft.media_url===null&&entry.key==='light_home_image_principles'?principlesCube:draft.media_url||''} onChange={event=>{setFile(null);set('media_url',event.target.value);}}/></label>{(draft.media_url||file)&&<button type="button" className="home-cms-text-button" onClick={()=>{setFile(null);set('media_url','');setDraft(current=>({...current,media_path:null}));}}>Remove photo from this block</button>}</div>:<label key={field}>{label}{field==='body'&&['reading','chapter'].includes(entry.kind)&&<small>{entry.kind==='chapter'?'Use ### for practice headings and blank lines for paragraphs.':'Full text retained. Use ## for section headings and blank lines for paragraphs.'}</small>}{['body','headline','subheadline'].includes(field)&&entry.kind!=='action'?<textarea aria-label={label} disabled={busy} rows={field==='body'?(entry.kind==='reading'?18:5):2} value={draft[field as HomeField]||''} onChange={event=>set(field as HomeField,event.target.value)}/>:<input aria-label={label} disabled={busy} value={draft[field as HomeField]||''} onChange={event=>set(field as HomeField,event.target.value)}/>}</label>)}
     {entry.kind==='milestone'&&<label>Display position<input aria-label="Display position" type="number" disabled={busy} value={draft.display_order} onChange={event=>{setDraft(current=>({...current,display_order:Number(event.target.value)}));setDirty(true);}}/><small>Lower numbers appear first. Shared with the onepager.</small></label>}
     {entry.kind!=='copy'&&<label className="home-cms-visible"><input type="checkbox" checked={draft.is_active} disabled={busy} onChange={event=>{setDraft(current=>({...current,is_active:event.target.checked}));setDirty(true);}}/> {entry.kind==='footer'?'Show footer statement':chaptersPage?'Visible on the Chapters page':principlesPage?'Visible on the Principles page':'Visible on the homepage'}</label>}
     {homeSections.some(([,key])=>key===entry.key)&&<div className="home-cms-order"><span>Section order</span><button disabled={busy||dirty} onClick={()=>void move(-1)}><ArrowUp size={15}/>Move up</button><button disabled={busy||dirty} onClick={()=>void move(1)}><ArrowDown size={15}/>Move down</button></div>}
    </div>
    <section className="home-cms-mini"><div className="home-cms-preview-caption"><h3>{dirty?'Live draft preview':'Published preview'}</h3><Link to={areaLink} target="_blank">View this area ↗</Link></div><HomepageEntryPreview entry={entry} row={previewRow}/></section>
    <details className="home-cms-page-preview" open={fullPreview} onToggle={event=>setFullPreview(event.currentTarget.open)}><summary>{chaptersPage?'Preview in the Chapters page layout':principlesPage?'Preview in the Principles page layout':'Preview in the actual homepage layout'}</summary><div className="home-cms-preview-caption"><span>Private preview. Links and interactive tools are disabled.</span><button onClick={()=>setDesktop(value=>!value)}>{desktop?'Show phone':'Show desktop'}</button></div>{fullPreview&&<div className={`home-cms-frame ${desktop?'is-desktop':''}`}><iframe ref={frame} title={`Actual ${pageName.toLowerCase()} draft preview`} src={`${pagePath}?__cms_preview=1${chaptersPage?`#${entry.anchor}`:''}`} onLoad={sendPreview}/></div>}</details>
   </div>
  </div>}
 </div>;
}
