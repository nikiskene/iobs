import {useUnsavedCmsChanges} from '../../hooks/useUnsavedCmsChanges';
import './homepageAdmin.css';
import {isHomepageKey,isPreviousHomepageKey,homepageEntryMap} from '../../content/homepageSchema';
// src/pages/admin/AwardSiteContentAdmin.tsx
import { cloneElement, isValidElement, useId, useCallback, useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react';
import { useSearchParams, Link, Navigate } from 'react-router-dom';
import {notifyCmsUpdate} from '../../lib/cmsUpdates';
import pageCopyCatalog from '../../content/pageCopyCatalog.json';
import { Pencil, Save, X } from 'lucide-react';
import { publicationMarker } from '../../lib/cmsPublication';
import { supabase } from '../../lib/supabase';
import { LANGUAGE_OPTIONS, type Locale } from '../../providers/LocaleProvider';
import { awardSiteDefaults } from '../../content/awardSiteTranslations';
import { arabicCmsCatalog, translateArabicCms } from '../../content/localizedCms';
import { localizedContentKey, type AwardSiteContent } from '../../providers/AwardSiteContentProvider';

const inputClass = 'w-full rounded-md border border-white/10 bg-white/5 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-500';
const sectionLabels: Record<string,string> = { homepage_images:'Homepage · Images', light_home:'Previous homepage', light_principles:'Homepage · Five principles', light_global:'Shared design', light_navigation:'Shared inner-page navigation', page_text:'Page text', global:'Global', hero:'Previous homepage hero', homepage:'Award & shared page copy', homepage_v3:'Previous homepage V3', partners:'Partners', general:'General', translations:'CMS translations' };

export default function AwardSiteContentAdmin() {
  const [params] = useSearchParams();
  const archive=params.get('view')==='archive';
  const [search, setSearch] = useState(params.get('search') || '');
  const [sectionFilter, setSectionFilter] = useState(params.get('section') || '');
  useEffect(()=>{setSearch(params.get('search')||'');setSectionFilter(params.get('section')||'');},[params]);
  const [locale, setLocale] = useState<Locale>('en');
  const [rows, setRows] = useState<AwardSiteContent[]>([]);
  const [editing, setEditing] = useState<AwardSiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true); setError('');
    const defaults: AwardSiteContent[] = [...awardSiteDefaults(locale),  ...pageCopyCatalog.map((entry,index) => ({ content_key:entry.key,locale,section:'page_text',label:entry.source,headline:entry.context,subheadline:null,body:locale === 'ar' ? translateArabicCms(entry.source) : entry.source,media_url:null,media_path:null,display_order:2000+index,is_active:true })), ...(locale === 'ar' ? arabicCmsCatalog.map((row,index) => ({ content_key:row.key,locale,section:'translations',label:row.source,headline:row.context,subheadline:null,body:row.translation,media_url:null,media_path:null,display_order:1000+index,is_active:true })) : [])];
    const query = supabase.from('award_site_content').select('*').order('display_order');
    const { data, error: loadError } = await (signal ? query.abortSignal(signal) : query);
    if (signal?.aborted) return;
    if (loadError) setError(loadError.message);
    const stored = (data as AwardSiteContent[]) || [];
    const known = new Set(defaults.map(row => localizedContentKey(row.content_key,locale)));
    const additional = stored.filter(row => row.locale === locale && row.section !== 'publication' && !known.has(row.content_key)).map(row => ({...row,content_key:row.content_key.replace(/__ar$/, '')}));
    setRows([...defaults.map((fallback) => {
      const storedKey = localizedContentKey(fallback.content_key, locale);
      const match = stored.find((item) => item.content_key === storedKey);
      return match ? { ...match, content_key:fallback.content_key, locale } : fallback;
    }), ...additional]);
    setLoading(false);
  },[locale]);

  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [load]);
  const groups = useMemo(() => rows.filter(row=>!['homepage_features','homepage_order'].includes(row.section)&&!isHomepageKey(row.content_key)&&isPreviousHomepageKey(row.content_key)===archive).filter(row => (!sectionFilter || row.section === sectionFilter)).filter(row => !search || [row.label,row.headline,row.body,row.content_key].some(value => value?.toLowerCase().includes(search.toLowerCase()))).reduce<Record<string,AwardSiteContent[]>>((acc,row) => { (acc[row.section] ||= []).push(row); return acc; }, {}), [rows,search,sectionFilter,archive]);
  const oldSection=params.get('section');
  if(['light_home','light_principles','homepage_images','homepage_current'].includes(oldSection||''))return <Navigate to={`/admin/content/homepage${oldSection==='light_principles'?'?entry=light_question_offer':oldSection==='homepage_images'?'?entry=light_home_image_institute_introduction':''}`} replace/>;
  if(homepageEntryMap.has(params.get('search')||''))return <Navigate to={`/admin/content/homepage?entry=${params.get('search')}`} replace/>;
  if (editing) return <ContentEditor row={editing} locale={locale} onClose={() => { setEditing(null); load(); }} />;

  return <div><div className="mb-6 flex flex-wrap gap-5 text-sm"><Link to="/admin/content/homepage" className="underline">Current homepage · live preview</Link><Link to="/admin/content/site-copy" className="underline">Other pages</Link><Link to="/admin/content/site-copy?view=archive" className="underline">Previous versions archive</Link></div>{archive&&<p className="mb-6 rounded border border-white/10 p-4 text-sm">Read-only reference content from retired designs. It is preserved here and does not control the current homepage.</p>}
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-2xl font-bold">{archive?'Previous versions archive':'Other website content'}</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-zinc-400">The current homepage has its own live editor. This area manages other pages, shared copy and translations.</p></div>
      <label className="text-sm text-zinc-300"><span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-zinc-500">Language</span><select aria-label="Content language" className={inputClass} value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>{LANGUAGE_OPTIONS.map((option) => <option key={option.code} value={option.code} className="bg-zinc-900">{option.label}</option>)}</select></label>
    </div>
    <div className="mt-6 flex flex-wrap gap-3"><select aria-label="Content section" className={inputClass + " max-w-xs"} value={sectionFilter} onChange={event => setSectionFilter(event.target.value)}><option value="">All sections</option>{[...new Set(rows.map(row => row.section))].map(section => <option value={section} key={section}>{sectionLabels[section] || section}</option>)}</select><Link to="/admin/content/pages" className="px-4 py-2">Page directory</Link></div>
    <input className={`${inputClass} mt-6 max-w-xl`} placeholder="Search copy or translation…" aria-label="Search copy or translation" value={search} onChange={event => setSearch(event.target.value)} />
    {error && <p className="mt-5 rounded-md border border-red-400/20 bg-red-400/10 px-4 py-2 text-sm text-red-400">{error}</p>}
    {loading && <p className="mt-8 text-zinc-500">Loading...</p>}
    {!loading && Object.entries(groups).map(([section,items]) => <section key={section} className="mt-9"><h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">{sectionLabels[section] || section}</h2><div className="space-y-3">{items.map((row) => <button key={`${row.content_key}-${locale}`} onClick={() => setEditing(row)} className="flex w-full items-center justify-between gap-5 rounded-xl border border-white/5 bg-white/[0.02] p-5 text-left hover:border-white/10"><span className="min-w-0"><span className="font-mono text-xs text-zinc-600">{row.content_key} · {locale.toUpperCase()}</span><strong className="mt-1 block text-white">{row.headline || row.label || 'Untitled'}</strong>{row.label && row.headline && <span className="mt-1 line-clamp-2 block text-sm text-zinc-500">{row.label}</span>}</span><Pencil className="h-4 w-4 shrink-0 text-zinc-500" /></button>)}</div></section>)}
  </div>;
}

function ContentEditor({row,locale,onClose}:{row:AwardSiteContent;locale:Locale;onClose:()=>void}){
 const [draft,setDraft]=useState(row),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const archive=isPreviousHomepageKey(row.content_key),textEntry=['translations','page_text'].includes(row.section);
 const dirty=JSON.stringify(draft)!==JSON.stringify(row);useUnsavedCmsChanges(dirty);
 if(row.content_key==='light_design')return <Navigate to="/admin/settings/design" replace/>;
 const sourceName=row.headline?.split('/').pop()?.replace(/\.tsx?$/,'');
 const fields:('label'|'headline'|'subheadline'|'body')[]=textEntry?['body']:row.content_key==='recognition_intro'||row.content_key==='light_navigation_more'?['label']:row.content_key==='partners_intro'||/^your_os_question_/.test(row.content_key)?['headline']:row.content_key==='your_os_intro'?['label','headline','body']:/^your_os_(identity|choices|speed)$/.test(row.content_key)?['headline','body']:['label','headline','subheadline','body'];
 const set=(field:keyof AwardSiteContent,value:string|boolean)=>setDraft(current=>({...current,[field]:value}));
 const back=()=>{if(!dirty||window.confirm('Discard these unsaved changes?'))onClose();};
 async function save(){setSaving(true);setError('');try{
  const payload={locale,content_key:localizedContentKey(row.content_key,locale),section:row.section,label:draft.label||null,headline:draft.headline||null,subheadline:draft.subheadline||null,body:draft.body||null,media_url:row.media_url,media_path:row.media_path,display_order:row.display_order,is_active:draft.is_active,updated_at:new Date().toISOString()};
  const {error}=await supabase.from('award_site_content').upsert([payload,publicationMarker(draft,locale)],{onConflict:'content_key,locale'});if(error)throw new Error(error.message);notifyCmsUpdate();onClose();
 }catch(error){setError(error instanceof Error?error.message:'Save failed.');}finally{setSaving(false);}}
 const labels={label:'Label / eyebrow',headline:'Headline',subheadline:'Subheadline',body:textEntry?(row.section==='translations'?'Arabic translation':'Published text'):'Body'};
 const preview=textEntry?{label:null,headline:null,subheadline:null,body:draft.is_active&&draft.body?draft.body:locale==='ar'?translateArabicCms(row.label||''):row.label}:Object.fromEntries(fields.map(field=>[field,draft[field]]));
 return <div><button onClick={back} className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm text-zinc-400"><X size={15}/>Back</button><p className="text-xs text-zinc-500">{archive?'Previous version · read only':textEntry?`Source: ${sourceName}`:row.section} · {locale.toUpperCase()}</p><h1 className="mt-2 text-2xl font-bold">{archive?'Archived copy':'Edit page copy'}</h1>
 <div className="mt-6 max-w-3xl space-y-5">{archive?<><p className="rounded border border-white/10 p-4 text-sm">This record belongs to an earlier design. Use the current homepage editor to change the live page.</p>{(['label','headline','subheadline','body','media_url','media_path'] as const).filter(field=>row[field]).map(field=><Field key={field} label={field}><textarea readOnly rows={field==='body'?10:2} className={inputClass} value={row[field]||''}/></Field>)}</>:<>
 {textEntry&&<><Field label="Original source (read only)"><textarea readOnly rows={4} className={inputClass} value={row.label||''}/></Field><p className="text-xs text-zinc-400">Source location: {row.headline}. Clearing the published text restores the original wording.</p></>}
 {fields.map(field=><Field key={field} label={labels[field]}><textarea aria-label={labels[field]} dir={locale==='ar'?'rtl':'ltr'} rows={field==='body'?10:2} disabled={saving} className={inputClass} value={draft[field]||''} onChange={event=>set(field,event.target.value)}/></Field>)}
 <section className="home-cms-mini"><div className="home-cms-preview-caption"><h2>{dirty?'Live draft text preview':'Published text preview'}</h2></div><div className="home-cms-plain-preview">{preview.label&&<p className="text-xs uppercase">{preview.label}</p>}{preview.headline&&<h2>{preview.headline}</h2>}{preview.subheadline&&<p>{preview.subheadline}</p>}{preview.body&&<p>{preview.body}</p>}</div></section>
 {textEntry&&<label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" checked={draft.is_active} disabled={saving} onChange={event=>set('is_active',event.target.checked)}/>Use this text override</label>}
 {error&&<p role="alert" className="home-cms-error">{error}</p>}<button disabled={saving} onClick={()=>void save()} className="inline-flex min-h-11 items-center gap-2 rounded bg-amber-600 px-5 py-3 text-white"><Save size={16}/>{saving?'Saving…':'Save content'}</button>
 </>}</div></div>;
}
function Field({label,children}:{label:string;children:ReactNode}){const id=useId();return <div className="block text-sm font-medium text-zinc-300"><label htmlFor={id} className="mb-1.5 block">{label}</label>{isValidElement(children)?cloneElement(children as ReactElement<{id?:string;'aria-label'?:string}>,{id,'aria-label':label}):children}</div>;}
