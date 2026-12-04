import { useNearViewport } from '../hooks/useNearViewport';
import ResponsivePublicImage from '../components/ResponsivePublicImage';
import { listAcknowledgements } from '../lib/listAcknowledgements';
import CmsSections from '../components/CmsSections';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import InstituteShell from '../components/institute/InstituteShell';
import InstituteFooter from '../components/institute/InstituteFooter';
import ScrollHero from '../components/ScrollHero';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
import { HOME_V3_SCALES } from '../content/homeV3Content';
import { usePublicChapters } from '../hooks/usePublicChapters';
import { acknowledgementPreview, safeWebUrl, type AcknowledgementNomination } from '../lib/acknowledgements';

export default function LightHomePage() {
  const { get, translate: tr } = useAwardSiteContent();
  const principle = get('light_principle');
  const stories = get('light_stories');
  const chapterCopy = get('light_chapters');
  const invitation = get('light_invitation');
  const yourOS = get('your_os_intro');
  const [items, setItems] = useState<AcknowledgementNomination[]>([]);
  const [storyState, setStoryState] = useState<'loading'|'ready'|'error'>('loading');
  const storySection = useNearViewport<HTMLElement>('500px');
  const chapterSection = useNearViewport<HTMLElement>('500px');
  const { chapters, loading, error } = usePublicChapters(false, chapterSection.isNear);
  useEffect(() => {
    if (!storySection.isNear) return;
    let live = true;
    void listAcknowledgements(0, 4).then(({ data, error }) => {
      if (!live) return;
      if (error) setStoryState('error');
      else { setItems(data || []); setStoryState('ready'); }
    });
    return () => { live = false; };
  }, [storySection.isNear]);
  return <InstituteShell>
    <main id="main-content" className="light-home">
      <ScrollHero />
      <CmsSections>
      {principle?.is_active && <section data-cms-key="light_principle" id="the-principle" data-light-chapter className="light-principle light-section">
        <p className="light-eyebrow">{principle.label}</p>
        <div><h2>{principle.headline}</h2><div className="light-two-notes"><p>{principle.subheadline}</p><p>{principle.body}</p></div></div>
      </section>}
      {stories?.is_active && <section ref={storySection.ref} data-cms-key="light_stories" id="recognition" data-light-chapter className="light-section light-recognition">
        <div className="light-section-head"><p className="light-eyebrow">{stories.label}</p><h2>{stories.headline}</h2><p>{stories.body}</p></div>
        {storyState === 'loading' && <p role="status">{tr('Loading acknowledgements…')}</p>}
        {storyState === 'error' && <p role="status">{tr('Acknowledgements could not be loaded. Please try again shortly.')}</p>}
        <div className="light-stories">{items.map(item => <article className="light-story" key={item.id}>
          <Link to={`/acknowledgement?nomination=${encodeURIComponent(item.id)}`}>
            <div className="light-story-image">{safeWebUrl(item.image_url) ? <ResponsivePublicImage src={item.image_url} sizes="(max-width: 1000px) 45vw, 24vw" loading="lazy" alt="" /> : <span>{item.company_name.charAt(0)}</span>}</div>
            <h3>{item.company_name}</h3><p className="light-story-preview">{tr(acknowledgementPreview(item))}</p>
          </Link>
          <details className="light-story-ray"><summary>{tr('Ray of impact')} <span aria-hidden="true">+</span></summary><p>{tr(HOME_V3_SCALES.find(ray => ray.id === item.ray)?.label || item.ray)}</p></details>
        </article>)}</div>
        <Link className="light-link" to="/acknowledgement">{stories.subheadline}</Link>
      </section>}
      {chapterCopy?.is_active && <section ref={chapterSection.ref} data-cms-key="light_chapters" id="chapters" data-light-chapter className="light-section light-chapters">
        <div className="light-section-head"><p className="light-eyebrow">{chapterCopy.label}</p><h2>{chapterCopy.headline}</h2><p>{chapterCopy.body}</p></div>
        {loading && <p role="status">{tr('Loading chapters…')}</p>}
        {error && <p role="status">{tr('We couldn’t load chapters. Please try again shortly.')}</p>}
        <div className="light-chapter-grid">{chapters.map(chapter => <Link to={`/chapters#chapter-${chapter.id}`} key={chapter.id}>
          <div>{safeWebUrl(chapter.hero_image_url) ? <ResponsivePublicImage src={chapter.hero_image_url} sizes="(max-width: 900px) 45vw, 24vw" alt="" loading="lazy" /> : <span aria-hidden="true">{chapter.city.charAt(0)}</span>}</div><h3>{chapter.city}</h3><p>{chapter.headline || chapter.name}</p>
        </Link>)}</div>
        <Link className="light-link" to="/chapters">{chapterCopy.subheadline}</Link>
      </section>}
      {invitation?.is_active && <section data-cms-key="light_invitation" className="light-section light-invitation"><p className="light-eyebrow">{invitation.label}</p><h2>{invitation.headline}</h2><p>{invitation.body}</p><Link className="light-button" to="/acknowledgement/nominate">{invitation.subheadline}</Link><Link className="light-link" to="/contact">{tr('Start a conversation')}</Link></section>}
      {yourOS?.is_active !== false && <section data-cms-key="your_os_intro" className="light-section light-invitation" aria-label="YourOS"><p className="light-eyebrow">{yourOS?.label||'YourOS · Identity. Choices. Speed.'}</p><h2>{yourOS?.headline||'What do you want to be known for?'}</h2><p>{yourOS?.body||'Four simple questions. Three possible identities. Find a starting point for the choices you make next.'}</p><Link className="light-button" to="/youros">{yourOS?.subheadline||'Create your identity'}</Link></section>}
      </CmsSections>
    </main>
    <InstituteFooter />
  </InstituteShell>;
}
