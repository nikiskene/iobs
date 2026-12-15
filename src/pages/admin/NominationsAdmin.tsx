import HomepageFeatureCheckbox from '../../components/homepage/HomepageFeatureCheckbox';
import {useUnsavedCmsChanges} from '../../hooks/useUnsavedCmsChanges';
import {notifyCmsUpdate} from '../../lib/cmsUpdates';
import AcknowledgementCard from '../../components/homepage/AcknowledgementCard';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useNominationMode, type NominationMode } from '../../providers/NominationModeProvider';
import { useAuth } from '../../hooks/useAuth';
import AdminAcknowledgementPhoto from '../../components/acknowledgement/AdminAcknowledgementPhoto';
import { prepareAcknowledgementPhoto } from '../../lib/acknowledgementPhoto';
import { safeWebUrl, PREVIEW_MAX_LENGTH, type AcknowledgementNomination } from '../../lib/acknowledgements';
import { NARRATIVE_MAX_LENGTH, narrativeLimitError, NOMINATION_RAYS, PRINCIPLE_IDS } from '../../content/nominationContent';
type Row = Omit<AcknowledgementNomination, 'upvotes' | 'downvotes' | 'my_vote'> & { is_visible: boolean };
export default function NominationsAdmin() {
  const {user}=useAuth();
  const uploadedPhoto=useRef<{file:File;url:string}|null>(null);
  const [photoPreview,setPhotoPreview]=useState('');
  const [photo,setPhoto]=useState<File|null>(null);
  useEffect(()=>{if(!photo){setPhotoPreview('');return;}const url=URL.createObjectURL(photo);setPhotoPreview(url);return()=>URL.revokeObjectURL(url);},[photo]);
  const { mode, error: modeError, refresh } = useNominationMode();
  const [rows, setRows] = useState<Row[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [more, setMore] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const editingId=editing?.id;
  useEffect(()=>{if(error&&editingId)document.querySelector('.ack-admin-error')?.scrollIntoView({block:'center',behavior:'smooth'});},[error,editingId]);
  useUnsavedCmsChanges(!!editing&&(!!photo||JSON.stringify(editing)!==JSON.stringify(rows.find(row=>row.id===editing.id))));
  const load = useCallback(async (offset = 0) => {
    const { data, error } = await supabase.from('acknowledgement_nominations').select('*').order('created_at', { ascending: false }).order('id').range(offset,offset+49);
    if (error) setError('Could not load company nominations.');
    else { setRows(previous => offset ? [...previous, ...data] : data); setMore(data.length === 50); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function changeMode(next: NominationMode) {
    setBusy(true); setError(''); setNotice('');
    const { data, error } = await supabase.from('nomination_settings').update({ mode: next }).eq('id', true).select('mode').single();
    if (error || data?.mode !== next) setError('The nomination mode could not be saved.');
    else { await refresh(); setNotice(`${next === 'award' ? 'Award' : 'Acknowledgement'} nominations are now active.`); }
    setBusy(false);
  }
  async function visibility(row: Row) {
    setBusy(true); setError('');
    const { data, error } = await supabase.from('acknowledgement_nominations').update({ is_visible: !row.is_visible }).eq('id', row.id).select('id').single();
    if (error || !data) setError('The nomination could not be updated.');
    else {setRows(previous => previous.map(item => item.id === row.id ? { ...item, is_visible: !row.is_visible } : item));notifyCmsUpdate();}
    setBusy(false);
  }
  async function saveEdit() {
    if (!editing) return;
    if(!editing.company_name.trim()){setError('Enter the company name.');return;}
    if(editing.website && !safeWebUrl(editing.website)){setError('Enter an http or https company website.');return;}
    if(editing.image_url && !safeWebUrl(editing.image_url)){setError('Enter an http or https photo URL.');return;}
    const limitError = narrativeLimitError(editing.description, editing.principles);
    if (limitError) { setError(limitError); return; }
    setBusy(true); setError('');
    try {
      let imageUrl=editing.image_url;
      if(photo&&uploadedPhoto.current?.file===photo)imageUrl=uploadedPhoto.current.url;
      else if(photo){
        if(!user)throw new Error('Sign in again before uploading a photo.');
        const prepared=await prepareAcknowledgementPhoto(photo);
        const extension={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[prepared.type];
        const path=`${user.id}/admin/${editing.id}/${crypto.randomUUID()}.${extension}`;
        const {error}=await supabase.storage.from('acknowledgement-images').upload(path,prepared,{contentType:prepared.type,cacheControl:'31536000'});
        if(error)throw new Error(`Photo upload failed: ${error.message}`);
        imageUrl=supabase.storage.from('acknowledgement-images').getPublicUrl(path).data.publicUrl;
        uploadedPhoto.current={file:photo,url:imageUrl};
      }
      const changes={company_name:editing.company_name.trim(),website:editing.website?.trim()||null,image_url:imageUrl,preview:editing.preview?.trim()||'',description:editing.description,ray:editing.ray,principles:editing.principles};
      const {data,error}=await supabase.from('acknowledgement_nominations').update(changes).eq('id',editing.id).select('*').single();
      if(error||!data)throw new Error(error?.message||'The submission could not be updated.');
      if(data.image_url!==imageUrl)throw new Error('The saved photo does not match your change. Please retry.');
      notifyCmsUpdate();
      setRows(current=>current.map(row=>row.id===editing.id?data as Row:row));setEditing(null);setPhoto(null);uploadedPhoto.current=null;setNotice('Submission updated, including its photo.');
    } catch(error){setError(error instanceof Error?error.message:'The submission could not be updated.');}
    finally {setBusy(false);}
  }
  return <div className="nominations-admin max-w-5xl space-y-8">
    <div><h1 className="text-3xl font-semibold">Acknowledgements</h1><p className="mt-3 text-zinc-400">One company record serves the public acknowledgement gallery and the homepage acknowledgement rail. Award nominations remain separate.</p></div>
    <section className="rounded-2xl border border-white/10 p-6"><h2 className="text-lg font-medium">Active nomination path</h2><div className="mt-4 flex flex-wrap gap-3" role="group" aria-label="Award or acknowledgement">
      {(['award','acknowledgement'] as const).map(value => <button key={value} disabled={busy || !mode} aria-pressed={mode === value} onClick={() => void changeMode(value)} className={`rounded-full border px-5 py-3 ${mode === value ? 'border-sky-400 bg-sky-500 text-white' : 'border-white/20 text-zinc-300'} disabled:opacity-50`}>{value === 'award' ? 'Award' : 'Acknowledgement'}</button>)}
    </div><p className="mt-4 text-sm text-zinc-400">Acknowledgement shows the “Acknowledgement” header button, company gallery and company submission form. Award restores the “Nominate” button and original award form. The inactive submission form is closed; existing company nominations and voting remain available.</p>
    <div className="mt-4 flex gap-6 text-sm underline"><Link to="/acknowledgement">View company gallery</Link><Link to="/award/nominate">View award nomination path</Link></div></section>
    {((error&&!editing) || modeError) && <p role="alert" className="text-red-400">{error || modeError} <button className="underline" onClick={() => { setError(''); void refresh(); void load(); }}>Try again</button></p>}
    {notice && <p className="ack-admin-saved" role="status">{notice}</p>}
    <section><h2 className="mb-4 text-xl">Company submissions</h2><p className="mb-6 text-sm text-zinc-400">New nominations are private until approved. Approve the submissions that should appear in the public gallery and the homepage acknowledgement rail; hide a published entry if needed.</p>
      {!rows.length && !error && <p className="text-zinc-400">No company submissions yet.</p>}
      <div className="space-y-4">{rows.map(row => <article key={row.id} className="rounded-xl border border-white/10 p-5">{editing?.id === row.id ? <div className="space-y-4"><div className="ack-admin-savebar"><strong>{photo?'Photo selected — not saved yet':'Editing submission'}</strong><button disabled={busy} onClick={()=>void saveEdit()}>{busy?'Saving…':'Save changes'}</button></div>{error&&<p className="ack-admin-error" role="alert">{error}</p>}<HomepageFeatureCheckbox kind="acknowledgements" id={row.id} eligible={row.is_visible&&!!row.image_url}/><AdminAcknowledgementPhoto imageUrl={editing.image_url} file={photo} disabled={busy} onFile={setPhoto} onUrl={value=>setEditing(current=>current?{...current,image_url:value}:current)}/><details className="ack-admin-preview"><summary>Live homepage preview</summary><div className="b1-site"><AcknowledgementCard story={editing} previewImage={photoPreview||undefined}/></div></details><fieldset disabled={busy} className="grid gap-4 md:grid-cols-2"><AdminField label="Company name" value={editing.company_name} onChange={value => setEditing(current => current ? { ...current, company_name: value } : current)} /><AdminField label="Website" value={editing.website || ''} onChange={value => setEditing(current => current ? { ...current, website: value } : current)} /><label className="md:col-span-2 text-sm">Preview (up to 240 characters)<textarea maxLength={PREVIEW_MAX_LENGTH} className="mt-1 w-full rounded border border-white/20 bg-transparent p-3" rows={2} value={editing.preview || ''} onChange={event => setEditing(current => current ? { ...current, preview: event.target.value } : current)} /></label><label className="md:col-span-2 text-sm">Description (up to 3,000 characters)<textarea maxLength={NARRATIVE_MAX_LENGTH} className="mt-1 w-full rounded border border-white/20 bg-transparent p-3" rows={3} value={editing.description} onChange={event => setEditing(current => current ? { ...current, description: event.target.value } : current)} /></label><label className="text-sm">Ray of impact<select className="mt-1 w-full rounded border border-white/20 bg-zinc-950 p-3" value={editing.ray} onChange={event => setEditing(current => current ? { ...current, ray: event.target.value } : current)}>{NOMINATION_RAYS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label></fieldset><fieldset disabled={busy} className="grid gap-3 rounded border border-white/10 p-4"><legend className="px-1 text-sm">Beautiful Success principles</legend>{PRINCIPLE_IDS.map(id => <label className="text-sm" key={id}>{id}<textarea maxLength={NARRATIVE_MAX_LENGTH} className="mt-1 w-full rounded border border-white/20 bg-transparent p-3" rows={3} value={editing.principles[id] || ''} onChange={event => setEditing(current => current ? { ...current, principles: { ...current.principles, [id]: event.target.value } } : current)} /></label>)}</fieldset><div className="flex gap-3"><button disabled={busy} onClick={() => void saveEdit()} className="rounded-lg bg-amber-300 px-4 py-2 text-sm text-black disabled:opacity-50">{busy ? 'Saving…' : 'Save submission'}</button><button disabled={busy} onClick={() => {setPhoto(null);setEditing(null);}} className="rounded-lg border border-white/20 px-4 py-2 text-sm">Cancel</button></div></div> : <>{safeWebUrl(row.image_url)&&<img src={safeWebUrl(row.image_url)} alt={row.company_name} className="mb-4 max-h-52 w-full object-contain"/>}<div className="flex items-start justify-between gap-4"><div><h3 className="text-lg">{row.company_name}</h3><HomepageFeatureCheckbox kind="acknowledgements" id={row.id} eligible={row.is_visible&&!!row.image_url}/><p className="mt-2 text-sm text-zinc-400">{row.description}</p><p className="mt-2 text-xs text-zinc-500">{row.is_visible ? 'Public' : 'Pending approval'} · {new Date(row.created_at).toLocaleDateString()}</p></div><div className="flex gap-2"><button disabled={busy} onClick={() => {setPhoto(null);setError('');setEditing(row);}} className="rounded-lg border border-white/20 px-4 py-2 text-sm">Edit</button><button disabled={busy} onClick={() => void visibility(row)} className="rounded-lg border border-white/20 px-4 py-2 text-sm disabled:opacity-50">{row.is_visible ? 'Hide' : 'Approve'}</button></div></div><details className="mt-4 text-sm"><summary className="cursor-pointer">Principle answers</summary>{Object.entries(row.principles).filter(([,value]) => value.trim()).map(([key,value]) => <p key={key} className="mt-3 whitespace-pre-wrap"><strong className="uppercase">{key}</strong><br />{value}</p>)}</details></>}</article>)}</div>
      {more && <button disabled={busy} className="mt-4 underline" onClick={() => void load(rows.length)}>Load more submissions</button>}
    </section>
  </div>;
}

function AdminField({ label, value, onChange }: { label:string; value:string; onChange:(value:string)=>void }) {
  return <label className="text-sm">{label}<input className="mt-1 w-full rounded border border-white/20 bg-transparent p-3" value={value} onChange={event => onChange(event.target.value)} /></label>;
}
