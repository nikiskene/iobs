import {useCmsRevision} from '../../hooks/useCmsRevision';
import { listAcknowledgements } from '../../lib/listAcknowledgements';
import { useAwardSiteContent } from '../../providers/AwardSiteContentProvider';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';
import { useNominationMode } from '../../providers/NominationModeProvider';
import { NOMINATION_RAYS, PRINCIPLE_IDS } from '../../content/nominationContent';
import { acknowledgementPreview, safeWebUrl, type AcknowledgementNomination } from '../../lib/acknowledgements';
import VoteButtons from '../../components/acknowledgement/VoteButtons';
import ReadingDialog from '../../components/acknowledgement/ReadingDialog';
import './acknowledgement.css';

export default function AcknowledgementPage() {
  const revision=useCmsRevision();
  const { translate: tr } = useAwardSiteContent();
  const { mode } = useNominationMode();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const selectedId = params.get('nomination');
  function selectNomination(id?: string) {
    const next = new URLSearchParams(params);
    if (id) next.set('nomination', id);
    else next.delete('nomination');
    setParams(next, { replace: !id, preventScrollReset: true });
  }
  const [items, setItems] = useState<AcknowledgementNomination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(async (offset = 0) => {
    setLoading(true); setError('');
    const { data, error } = await listAcknowledgements(offset, 24);
    if (error) setError('We could not load the nominations. Please try again.');
    else { setItems(previous => offset ? [...previous, ...data] : data); setMore(data.length === 24); }
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load, user?.id, revision]);
  async function vote(item: AcknowledgementNomination, direction: number) {
    if (!user) { navigate('/login?returnTo=/acknowledgement'); return; }
    if (busy) return;
    setBusy(item.id); setError('');
    const value = item.my_vote === direction ? 0 : direction;
    const { error } = await supabase.rpc('vote_acknowledgement', { p_nomination_id: item.id, p_value: value });
    if (error) setError('Your vote could not be saved. Please try again.');
    else setItems(previous => previous.map(row => row.id === item.id ? {
      ...row, my_vote: value,
      upvotes: Number(row.upvotes) - Number(row.my_vote === 1) + Number(value === 1),
      downvotes: Number(row.downvotes) - Number(row.my_vote === -1) + Number(value === -1),
    } : row));
    setBusy(null);
  }
  const selected = items.find(item => item.id === selectedId);
  const voteControls = (item: AcknowledgementNomination) => <VoteButtons item={item} busy={busy} onVote={direction => void vote(item, direction)} />;
  return <main className="ack-page">
    <section className="ack-hero">
      <p className="ibs-eyebrow">{tr("Beautiful Success · Acknowledgement")}</p>
      <h1>{tr("Good companies.")}<br /><em>{tr("Beautiful impact.")}</em></h1>
      <div className="ack-hero-bottom"><p>{tr("Discover companies making a difference through the principles of Beautiful Success. Share a nomination. Add your vote.")}</p>
        <div className="ack-hero-actions">{mode === 'acknowledgement' && <Link className="award-button" to="/acknowledgement/nominate">{tr("Nominate a company")}<ArrowUpRight size={18} /></Link>}{user && <Link className="ack-my-link" to="/acknowledgement/mine">{tr("My submissions")}</Link>}</div>
      </div>
    </section>
    <section className="ack-gallery" aria-label={tr("Company nominations")}>
      <div className="ack-gallery-heading"><div><p className="ibs-eyebrow">{tr("The community’s nominations")}</p><h2>{tr("Success worth seeing.")}</h2></div><p>{tr("Newest first · Upvote or downvote")}<br />{tr(user ? 'One vote per company. Change it anytime.' : 'Everyone can browse. Sign in to vote.')}</p></div>
      {error && <div role="alert" className="ack-notice">{tr(error)} <button onClick={() => void load()}>{tr("Try again")}</button></div>}
      {!loading && !error && !items.length && <div className="ack-empty"><h3>{tr("Who should be here?")}</h3><p>{tr("Bring a company’s contribution into view. The first nomination could be yours.")}</p>{mode === 'acknowledgement' && <Link to="/acknowledgement/nominate">{tr("Nominate a company →")}</Link>}</div>}
      <div className="ack-stack">{items.map(item => <article className="ack-card ack-feature" key={item.id}>
        <div className="ack-card-image">{safeWebUrl(item.image_url) ? <img src={safeWebUrl(item.image_url)} alt={item.company_name} loading="lazy" onError={event => { event.currentTarget.style.display = 'none'; }} /> : <span aria-hidden="true">{item.company_name.slice(0,1)}</span>}</div>
        <div className="ack-card-body"><div className="ack-tags"><span>{tr("Ray of impact")} · {tr(NOMINATION_RAYS.find(([id]) => id === item.ray)?.[1] || item.ray)}</span></div>
          <h3>{item.company_name}</h3><p className="ack-preview">{tr(acknowledgementPreview(item))}</p>
          <div className="ack-entry-actions"><button className="ack-read" onClick={() => selectNomination(item.id)} aria-label={`Read the full nomination for ${item.company_name}`} aria-haspopup="dialog">{tr("Read the nomination")}<ArrowUpRight size={17} /></button>{safeWebUrl(item.website || '') && <a className="ack-website" href={safeWebUrl(item.website || '')} target="_blank" rel="noopener noreferrer">{tr("Company website ↗")}</a>}</div>
          {voteControls(item)}
        </div>
      </article>)}</div>
      {loading && <p role="status">{tr("Loading nominations…")}</p>}
      {more && <button className="award-button ack-more" disabled={loading} onClick={() => void load(items.length)}>{tr("Show more companies")}</button>}
    </section>
    {selected && <ReadingDialog title={selected.company_name} eyebrow={`${tr("Ray of impact")} · ${tr(NOMINATION_RAYS.find(([id]) => id === selected.ray)?.[1] || selected.ray)}`} onClose={() => selectNomination()}>
      {safeWebUrl(selected.image_url) && <div className="ack-reading-image"><img src={safeWebUrl(selected.image_url)} alt={selected.company_name} /></div>}
      <p className="ack-reading-intro">{tr(selected.description)}</p>
      {PRINCIPLE_IDS.some(id => selected.principles[id]?.trim()) && <nav className="ack-reading-nav" aria-label={tr("Principles in this nomination")}>{PRINCIPLE_IDS.filter(id => selected.principles[id]?.trim()).map(id => <button type="button" key={id} onClick={() => document.getElementById(`reading-${id}`)?.scrollIntoView({ block: 'start' })}>{tr(id)}</button>)}</nav>}
      {PRINCIPLE_IDS.filter(id => selected.principles[id]?.trim()).map(id => <section id={`reading-${id}`} className="ack-reading-principle" key={id}><h3>{tr(id)}</h3><p>{tr(selected.principles[id])}</p></section>)}
      {safeWebUrl(selected.website || '') && <a className="ack-reading-website" href={safeWebUrl(selected.website || '')} target="_blank" rel="noopener noreferrer">{tr("Visit company website")} <ArrowUpRight size={17} /></a>}
      {error && <p role="alert" className="ack-notice">{error}</p>}
      {voteControls(selected)}<p className="ack-vote-note">{tr("Votes are community input. The Institute decides which companies receive an acknowledgement.")}</p>
    </ReadingDialog>}
  </main>;
}
