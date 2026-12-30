import { useAwardSiteContent } from '../../providers/AwardSiteContentProvider';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { usePublicChapters } from '../../hooks/usePublicChapters';
import ChapterCard from '../../components/chapters/ChapterCard';
import ChapterManifesto from '../../components/chapters/ChapterManifesto';
import { chapterManifestoDefaults } from '../../content/chapterManifesto';

export default function ChaptersPage() {
  const { translate: tr, get, previewKey } = useAwardSiteContent();
  const { chapters, heads, events, loading, error } = usePublicChapters(true);
  const { hash } = useLocation();
  const opening = get('chapter_page_intro') || chapterManifestoDefaults.get('chapter_page_intro')!;
  const labels = get('chapter_manifesto_labels') || chapterManifestoDefaults.get('chapter_manifesto_labels')!;
  const directory = get('chapter_directory_intro') || chapterManifestoDefaults.get('chapter_directory_intro')!;
  useEffect(() => {
    const preview = new URLSearchParams(location.search).get('__cms_preview') === '1';
    if ((!loading || preview) && hash.startsWith('#chapter-')) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'start', behavior: preview ? 'instant' : 'auto' });
    }
  }, [hash, chapters, loading]);
  useEffect(() => {
    if (!previewKey) return;
    const frame = requestAnimationFrame(() => document.querySelector(`[data-cms-key="${previewKey}"]`)?.scrollIntoView({ block: 'start', behavior: 'instant' }));
    const stop = (event: MouseEvent) => {
      if ((event.target as Element).closest?.('a')) { event.preventDefault(); event.stopPropagation(); }
    };
    document.addEventListener('click', stop, true);
    const robots = document.createElement('meta'); robots.name = 'robots'; robots.content = 'noindex,nofollow'; document.head.append(robots);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('click', stop, true); robots.remove(); };
  }, [previewKey]);
  return (
    <main className="chapters-page" id="chapters">
      <div className="chapters-page-inner">
        {opening.is_active && <header className="chapters-page-opening" data-cms-key={opening.content_key}>
          <p className="manifesto-eyebrow">{opening.label}</p>
          <h1>{opening.headline}</h1>
          <div>{opening.subheadline && <h2>{opening.subheadline}</h2>}{opening.body && <p>{opening.body}</p>}{labels.is_active && labels.subheadline && <a className="chapters-opening-link" href="#chapter-directory">{labels.subheadline} ↓</a>}</div>
        </header>}
        <ChapterManifesto />
        <section id="chapter-directory" className="chapter-directory" aria-label={directory.headline || tr('Chapters')}>
          {directory.is_active && <header className="chapter-directory-heading" data-cms-key={directory.content_key}>
            <p className="manifesto-eyebrow">{directory.label}</p><h2>{directory.headline}</h2>{directory.body && <p>{directory.body}</p>}
          </header>}
          {loading && <p role="status">{tr('Loading chapters…')}</p>}
          {error && <p role="alert">{tr('We couldn’t load chapters. Please try again shortly.')}</p>}
          {!loading && !error && !chapters.length && <p>{tr('Our chapters will be announced here shortly.')}</p>}
          {[...new Set(chapters.map(c => c.continent))].sort().map(continent => (
            <section key={continent} className="chapter-continent">
              <h3>{tr(continent)}</h3>
              <div className="space-y-8">
                {chapters.filter(c => c.continent === continent).map(c => (
                  <ChapterCard key={c.id} chapter={c} head={heads.find(h => h.chapter_id === c.id)} events={events.filter(e => e.chapter_id === c.id)} />
                ))}
              </div>
            </section>
          ))}
        </section>
      </div>
    </main>
  );
}
