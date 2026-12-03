import { listAcknowledgements } from '../lib/listAcknowledgements';
import CmsSections from '../components/CmsSections';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import InstituteShell from '../components/institute/InstituteShell';
import InstituteFooter from '../components/institute/InstituteFooter';
import SeamlessWaves from '../components/SeamlessWaves';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
import { PRINCIPLE_KEYS, HOME_V3_SCALES } from '../content/homeV3Content';
import { usePublicChapters } from '../hooks/usePublicChapters';
import { acknowledgementPreview, safeWebUrl, type AcknowledgementNomination } from '../lib/acknowledgements';

export default function LightHomePage() {
  const { get, translate: tr } = useAwardSiteContent();
  const hero = get('light_hero');
  const principle = get('light_principle');
  const principles = get('light_principles');
  const stories = get('light_stories');
  const chapterCopy = get('light_chapters');
  const invitation = get('light_invitation');
  const scaleCopy = get('light_scale');
  const [scale, setScale] = useState(0);
  const [items, setItems] = useState<AcknowledgementNomination[]>([]);
  const [storyState, setStoryState] = useState<'loading'|'ready'|'error'>('loading');
  const { chapters, loading, error } = usePublicChapters();
  const [active, setActive] = useState('opening');
  useEffect(() => {
    let live = true;
    void listAcknowledgements(0, 4).then(({ data, error }) => {
      if (!live) return;
      if (error) setStoryState('error');
      else { setItems(data || []); setStoryState('ready'); }
    });
    return () => { live = false; };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: '-15% 0px -65% 0px' });
    document.querySelectorAll('[data-light-chapter]').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  const chapterLinks = [['opening', hero?.label], ['the-principle', principle?.label], ['principles', principles?.label], ['recognition', stories?.label], ['chapters', chapterCopy?.label]];
  const currentScale = get(`hero_${['me','community','team','company','country','world','universe'][scale]}`);
  return <InstituteShell>
    <nav className="light-chapter-rail" aria-label={tr('Page chapters')}>
      {chapterLinks.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}><i />{label}</a>)}
    </nav>
    <main id="main-content" className="light-home">
      <section id="opening" data-light-chapter className="light-opening">
        <div className="light-opening-copy">
          <p className="light-eyebrow">{hero?.label}</p>
          <h1>{hero?.headline}</h1>
          <div className="light-opening-bottom"><p>{hero?.body}</p><a className="light-link" href="#the-principle">{hero?.subheadline}</a></div>
        </div>
        <div className="light-opening-film"><SeamlessWaves source={safeWebUrl(hero?.media_url || '')} image={safeWebUrl(hero?.media_path || '')} /></div><p className="light-film-caption">{get('site_claim')?.headline?.replace('what your do does', 'what you do does')}</p>
      </section>
      <CmsSections>
      {principle?.is_active && <section data-cms-key="light_principle" id="the-principle" data-light-chapter className="light-principle light-section">
        <p className="light-eyebrow">{principle.label}</p>
        <div><h2>{principle.headline}</h2><div className="light-two-notes"><p>{principle.subheadline}</p><p>{principle.body}</p></div></div>
      </section>}
      {principles?.is_active && <section data-cms-key="light_principles" id="principles" data-light-chapter className="light-section light-principles-section">
        <div className="light-section-head"><p className="light-eyebrow">{principles.label}</p><h2>{principles.headline}</h2><p>{principles.body}</p></div>
        <div className="light-principles-list">{PRINCIPLE_KEYS.map(key => {
          const item = get(key);
          if (!item?.is_active) return null;
          const question = get(`light_question_${['offer','create','echo','momentum','legacy'][PRINCIPLE_KEYS.indexOf(key)]}`);
          return <details key={key} className="light-principle-row"><summary><h3 className="light-question-design"><span>{question?.label}</span><strong>{question?.headline}</strong>{question?.subheadline && <span>{question.subheadline}</span>}</h3><p className="light-question-contrast">{question?.body}</p><span className="light-expand" aria-label={tr('More')}>+</span></summary><div className="light-principle-answer"><h4>{item.label}</h4><p>{item.body || item.subheadline || item.headline}</p><Link className="light-link" to={`/principles#${key}`}>{principles.subheadline}</Link></div></details>;
        })}</div>
      </section>}
      {stories?.is_active && <section data-cms-key="light_stories" id="recognition" data-light-chapter className="light-section light-recognition">
        <div className="light-section-head"><p className="light-eyebrow">{stories.label}</p><h2>{stories.headline}</h2><p>{stories.body}</p></div>
        {storyState === 'loading' && <p role="status">{tr('Loading acknowledgements…')}</p>}
        {storyState === 'error' && <p role="status">{tr('Acknowledgements could not be loaded. Please try again shortly.')}</p>}
        <div className="light-stories">{items.map(item => <article className="light-story" key={item.id}>
          <Link to={`/acknowledgement?nomination=${encodeURIComponent(item.id)}`}>
            <div className="light-story-image">{safeWebUrl(item.image_url) ? <img src={safeWebUrl(item.image_url)} loading="lazy" alt="" /> : <span>{item.company_name.charAt(0)}</span>}</div>
            <h3>{item.company_name}</h3><p className="light-story-preview">{tr(acknowledgementPreview(item))}</p>
          </Link>
          <details className="light-story-ray"><summary>{tr('Ray of impact')} <span aria-hidden="true">+</span></summary><p>{tr(HOME_V3_SCALES.find(ray => ray.id === item.ray)?.label || item.ray)}</p></details>
        </article>)}</div>
        <Link className="light-link" to="/acknowledgement">{stories.subheadline}</Link>
      </section>}
      <section data-cms-key="light_scale" id="scale-of-impact" className="light-section light-scale">
        <div className="light-section-head"><p className="light-eyebrow">{tr('Scales of impact')}</p><h2>{scaleCopy?.headline}</h2><p>{scaleCopy?.subheadline}</p></div>
        <div className="light-scale-options" role="group" aria-label={tr('Scale of impact')}>{HOME_V3_SCALES.map((item, index) => <button key={item.id} type="button" aria-pressed={scale === index} onClick={() => setScale(index)}><span className="light-ray-label"><span className="light-ray-prefix">{tr(item.label).split(' ').slice(0, -1).join(' ') || '\u00a0'}</span><strong>{tr(item.label).split(' ').slice(-1)[0]}</strong><span aria-hidden="true">&nbsp;</span></span></button>)}</div>
        <div className="light-scale-response" aria-live="polite"><h3>{currentScale?.headline}</h3><p>{scaleCopy?.body}</p></div>
      </section>
      {chapterCopy?.is_active && <section data-cms-key="light_chapters" id="chapters" data-light-chapter className="light-section light-chapters">
        <div className="light-section-head"><p className="light-eyebrow">{chapterCopy.label}</p><h2>{chapterCopy.headline}</h2><p>{chapterCopy.body}</p></div>
        {loading && <p role="status">{tr('Loading chapters…')}</p>}
        {error && <p role="status">{tr('We couldn’t load chapters. Please try again shortly.')}</p>}
        <div className="light-chapter-grid">{chapters.map(chapter => <Link to={`/chapters#chapter-${chapter.id}`} key={chapter.id}>
          <div>{safeWebUrl(chapter.hero_image_url) ? <img src={safeWebUrl(chapter.hero_image_url)} alt="" loading="lazy" /> : <span aria-hidden="true">{chapter.city.charAt(0)}</span>}</div><h3>{chapter.city}</h3><p>{chapter.headline || chapter.name}</p>
        </Link>)}</div>
        <Link className="light-link" to="/chapters">{chapterCopy.subheadline}</Link>
      </section>}
      {invitation?.is_active && <section data-cms-key="light_invitation" className="light-section light-invitation"><p className="light-eyebrow">{invitation.label}</p><h2>{invitation.headline}</h2><p>{invitation.body}</p><Link className="light-button" to="/acknowledgement/nominate">{invitation.subheadline}</Link><Link className="light-link" to="/contact">{tr('Start a conversation')}</Link></section>}
      </CmsSections>
    </main>
    <InstituteFooter />
  </InstituteShell>;
}
