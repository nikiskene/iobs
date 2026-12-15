// src/pages/admin/AwardSiteContentAdmin.tsx
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { homepageImageDefaults } from '../../content/homepageImages';
import pageCopyCatalog from '../../content/pageCopyCatalog.json';
import { Pencil, Save, X } from 'lucide-react';
import { publicationMarker } from '../../lib/cmsPublication';
import { supabase } from '../../lib/supabase';
import { LANGUAGE_OPTIONS, type Locale } from '../../providers/LocaleProvider';
import { awardSiteDefaults } from '../../content/awardSiteTranslations';
import { arabicCmsCatalog, translateArabicCms } from '../../content/localizedCms';
import { localizedContentKey, type AwardSiteContent } from '../../providers/AwardSiteContentProvider';

const inputClass = 'w-full rounded-md border border-white/10 bg-white/5 px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-amber-500';
const sectionLabels: Record<string,string> = { homepage_images:'Homepage · Images', light_home:'New Homepage', light_principles:'Homepage question designs', light_global:'New Footer', light_navigation:'New Navigation', page_text:'Page text', global:'Global', hero:'Homepage Hero', homepage:'Homepage Sections', homepage_v3:'Homepage V3', partners:'Partners', general:'General', translations:'CMS translations' };

export default function AwardSiteContentAdmin() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('search') || '');
  const [sectionFilter, setSectionFilter] = useState(params.get('section') || '');
  const [locale, setLocale] = useState<Locale>('en');
  const [rows, setRows] = useState<AwardSiteContent[]>([]);
  const [editing, setEditing] = useState<AwardSiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async (signal?: AbortSignal) => {
    setLoading(true); setError('');
    const defaults: AwardSiteContent[] = [...awardSiteDefaults(locale), ...homepageImageDefaults.map(row=>({...row,locale})), ...pageCopyCatalog.map((entry,index) => ({ content_key:entry.key,locale,section:'page_text',label:entry.source,headline:entry.context,subheadline:null,body:locale === 'ar' ? translateArabicCms(entry.source) : entry.source,media_url:null,media_path:null,display_order:2000+index,is_active:true })), ...(locale === 'ar' ? arabicCmsCatalog.map((row,index) => ({ content_key:row.key,locale,section:'translations',label:row.source,headline:row.context,subheadline:null,body:row.translation,media_url:null,media_path:null,display_order:1000+index,is_active:true })) : [])];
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
  };

  useEffect(() => { const controller = new AbortController(); void load(controller.signal); return () => controller.abort(); }, [locale]);
  const groups = useMemo(() => rows.filter(row => (!sectionFilter || row.section === sectionFilter)).filter(row => !search || [row.label,row.headline,row.body,row.content_key].some(value => value?.toLowerCase().includes(search.toLowerCase()))).reduce<Record<string,AwardSiteContent[]>>((acc,row) => { (acc[row.section] ||= []).push(row); return acc; }, {}), [rows,search,sectionFilter]);
  if (editing) return <ContentEditor row={editing} locale={locale} onClose={() => { setEditing(null); load(); }} />;

  return <div>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-2xl font-bold">Website content</h1><p className="mt-1 max-w-2xl text-sm leading-6 text-zinc-400">Manage homepage sections, navigation, footer, page text and Arabic translations. Dedicated editors manage chapters, people, acknowledgements and experiences.</p></div>
      <label className="text-sm text-zinc-300"><span className="mb-1.5 block text-xs uppercase tracking-[0.18em] text-zinc-500">Language</span><select aria-label="Content language" className={inputClass} value={locale} onChange={(e) => setLocale(e.target.value as Locale)}>{LANGUAGE_OPTIONS.map((option) => <option key={option.code} value={option.code} className="bg-zinc-900">{option.label}</option>)}</select></label>
    </div>
    <div className="mt-6 flex flex-wrap gap-3"><select aria-label="Content section" className={inputClass + " max-w-xs"} value={sectionFilter} onChange={event => setSectionFilter(event.target.value)}><option value="">All sections</option>{[...new Set(rows.map(row => row.section))].map(section => <option value={section} key={section}>{sectionLabels[section] || section}</option>)}</select><Link to="/admin/content/pages" className="px-4 py-2">Page directory</Link></div>
    <input className={`${inputClass} mt-6 max-w-xl`} placeholder="Search copy or translation…" aria-label="Search copy or translation" value={search} onChange={event => setSearch(event.target.value)} />
    {error && <p className="mt-5 rounded-md border border-red-400/20 bg-red-400/10 px-4 py-2 text-sm text-red-400">{error}</p>}
    {loading && <p className="mt-8 text-zinc-500">Loading...</p>}
    {!loading && Object.entries(groups).map(([section,items]) => <section key={section} className="mt-9"><h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-amber-400">{sectionLabels[section] || section}</h2><div className="space-y-3">{items.map((row) => <button key={`${row.content_key}-${locale}`} onClick={() => setEditing(row)} className="flex w-full items-center justify-between gap-5 rounded-xl border border-white/5 bg-white/[0.02] p-5 text-left hover:border-white/10"><span className="min-w-0"><span className="font-mono text-xs text-zinc-600">{row.content_key} · {locale.toUpperCase()}</span><strong className="mt-1 block text-white">{row.headline || row.label || 'Untitled'}</strong>{row.label && row.headline && <span className="mt-1 line-clamp-2 block text-sm text-zinc-500">{row.label}</span>}</span><Pencil className="h-4 w-4 shrink-0 text-zinc-500" /></button>)}</div></section>)}
  </div>;
}

function ContentEditor({ row, locale, onClose }: { row:AwardSiteContent; locale:Locale; onClose:()=>void }) {
  const [draft,setDraft] = useState(row); const [uploading,setUploading] = useState(false);
  const imageSlot = row.section === 'homepage_images';
  async function upload(file?:File) {
    if (!file) return;
    if (!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type) || file.size > 12*1024*1024) { setError('Choose a JPG, PNG, WebP or AVIF image up to 12 MB.'); return; }
    setUploading(true); setError('');
    try {
      const extension = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/avif':'avif'}[file.type];
      const path = `${row.content_key}/${crypto.randomUUID()}.${extension}`;
      const {error} = await supabase.storage.from('homepage-images').upload(path,file,{contentType:file.type,cacheControl:'31536000'});
      if(error) throw error;
      const {data} = supabase.storage.from('homepage-images').getPublicUrl(path);
      setDraft(current=>({...current,media_url:data.publicUrl,media_path:path}));
    } catch (error) { setError(error instanceof Error ? error.message : 'Upload failed. Run the homepage images SQL first, then try again.'); }
    finally { setUploading(false); }
  }; const [saving,setSaving] = useState(false); const [error,setError] = useState('');
  const set = (key:keyof AwardSiteContent,value:string|boolean|number|null) => setDraft((current) => ({...current,[key]:value}));
  const save = async () => {
    setSaving(true); setError('');
    if (draft.media_url && !/^https:\/\//i.test(draft.media_url)) { setError('Use an HTTPS media URL.'); setSaving(false); return; }
    const payload = { locale, content_key:localizedContentKey(row.content_key,locale), section:draft.section, label:draft.label || null, headline:draft.headline || null, subheadline:draft.subheadline || null, body:draft.body || null, media_url:draft.media_url || null, media_path:draft.media_path || null, display_order:draft.display_order, is_active:draft.is_active, updated_at:new Date().toISOString() };
    const { error:updateError } = await supabase.from('award_site_content').upsert([payload, publicationMarker(draft,locale)],{ onConflict:'content_key,locale' });
    if (updateError) { setError(updateError.message); setSaving(false); return; } window.dispatchEvent(new Event('iobs:content-updated')); onClose();
  };
  return <div><button onClick={onClose} className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"><X className="h-4 w-4" /> Back</button><p className="font-mono text-xs text-zinc-500">{row.content_key} · {locale.toUpperCase()}</p><h1 className="mt-2 text-2xl font-bold">{imageSlot ? 'Edit Homepage Image' : 'Edit Site Copy'}</h1><div className="mt-6 max-w-3xl space-y-5">
    {['translations','page_text'].includes(row.section) ? <Field label="English source (read only)"><textarea readOnly dir="ltr" rows={5} className={inputClass} value={draft.label || ''} /></Field> : <Field label="Label / eyebrow"><input dir={locale === 'ar' ? 'rtl' : 'ltr'} className={inputClass} value={draft.label || ''} onChange={(e) => set('label',e.target.value)} /></Field>}
    <Field label={['translations','page_text'].includes(row.section) ? 'Source location' : 'Headline'}><textarea readOnly={['translations','page_text'].includes(row.section)} dir={['translations','page_text'].includes(row.section) ? 'ltr' : locale === 'ar' ? 'rtl' : 'ltr'} rows={3} className={`${inputClass} resize-none`} value={draft.headline || ''} onChange={(e) => set('headline',e.target.value)} /></Field>
    <Field label={imageSlot ? "Image description (alt text)" : "Subheadline"}><textarea dir={locale === 'ar' ? 'rtl' : 'ltr'} rows={2} className={`${inputClass} resize-none`} value={draft.subheadline || ''} onChange={(e) => set('subheadline',e.target.value)} /></Field>
    <Field label={['translations','page_text'].includes(row.section) ? (row.section === 'page_text' ? 'Published text' : 'Arabic translation') : imageSlot ? 'Caption / photo credit' : 'Body'}><textarea aria-label={['translations','page_text'].includes(row.section) ? (row.section === 'page_text' ? 'Published text' : 'Arabic translation') : 'Body'} dir={locale === 'ar' ? 'rtl' : 'ltr'} rows={['translations','page_text'].includes(row.section) ? 12 : 5} className={`${inputClass} resize-none`} value={draft.body || ''} onChange={(e) => set('body',e.target.value)} /></Field>
    {imageSlot && <div className="space-y-3"><Field label="Upload image"><input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading || saving} onChange={event=>void upload(event.target.files?.[0])}/></Field><p className="text-sm text-zinc-400">{uploading ? 'Uploading…' : 'Add alt text and an optional caption, then Save content to publish. Empty slots stay hidden.'}</p>{draft.media_url && <><img src={draft.media_url} alt={draft.subheadline || 'Homepage image preview'} className="max-h-72 w-full object-contain"/><button type="button" onClick={()=>setDraft(current=>({...current,media_url:null,media_path:null}))} className="underline">Remove image from this slot</button></>}</div>}
    {!imageSlot && !['translations','page_text'].includes(row.section) && <><Field label="Media URL (HTTPS video or image)"><input type="url" className={inputClass} value={draft.media_url || ''} onChange={event => set('media_url',event.target.value)} /></Field><Field label="Poster image URL (homepage film)"><input className={inputClass} value={draft.media_path || ''} onChange={event => set('media_path',event.target.value)} /></Field><p className="text-sm text-zinc-400">For the homepage hero, use Media URL for a video and Poster image URL for its still image. Leave blank to use the included ocean film.</p></>}
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Section"><input readOnly={['translations','page_text'].includes(row.section)} className={inputClass} value={draft.section} onChange={(e) => set('section',e.target.value)} /></Field><Field label="Display order"><input type="number" className={inputClass} value={draft.display_order} onChange={(e) => set('display_order',Number(e.target.value))} /></Field></div>
    <label className="flex items-center gap-3 text-sm text-zinc-300"><input type="checkbox" checked={draft.is_active} onChange={(e) => set('is_active',e.target.checked)} /> Active</label>
    {error && <p className="rounded-md border border-red-400/20 bg-red-400/10 px-4 py-2 text-sm text-red-400">{error}</p>}
    <button onClick={save} disabled={saving || uploading} className="inline-flex items-center gap-2 rounded-md bg-amber-600 px-5 py-2.5 font-medium text-white hover:bg-amber-500 disabled:opacity-50"><Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save content'}</button>
  </div></div>;
}
function Field({label,children}:{label:string;children:ReactNode}){return <label className="block text-sm font-medium text-zinc-300"><span className="mb-1.5 block">{label}</span>{children}</label>;}
