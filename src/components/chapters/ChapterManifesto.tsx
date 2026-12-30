import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUpRight, Plus } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { useAwardSiteContent, type AwardSiteContent } from '../../providers/AwardSiteContentProvider';
import { chapterManifestoDefaults, chapterPrincipleIds, type ChapterPrincipleId } from '../../content/chapterManifesto';
import './chapterManifesto.css';

type GetContent = (key: string) => AwardSiteContent;

/** Five stages of the same visual language: an opening, a meeting, a ripple,
 * a movement and a structure that continues beyond its first contributor. */
export function ChapterPrincipleGraphic({ principle }: { principle: ChapterPrincipleId }) {
  const dot = (x: number, y: number, accent = false, size = 8) => <circle cx={x} cy={y} r={size} className={accent ? 'manifesto-dot-accent' : 'manifesto-dot'} />;
  return <svg className={`manifesto-graphic manifesto-graphic-${principle}`} viewBox="0 0 360 200" fill="none" aria-hidden="true" focusable="false">
    {principle === 'offer' && <>
      <circle className="manifesto-wash" cx="180" cy="100" r="78" />
      <path d="M192 30a72 72 0 1 0 0 140" className="manifesto-line" />
      <path d="M105 100h130m-17-17 17 17-17 17" className="manifesto-line" />
      {dot(105, 100)}{dot(257, 100, true, 15)}
      <circle cx="257" cy="100" r="26" className="manifesto-line-faint" />
    </>}
    {principle === 'create' && <>
      <circle className="manifesto-wash" cx="150" cy="100" r="72" />
      <circle cx="150" cy="100" r="61" className="manifesto-line" />
      <circle cx="215" cy="100" r="61" className="manifesto-line" />
      <path d="M182 65v70m-35-35h70" className="manifesto-line-faint" />
      {dot(89, 100)}{dot(276, 100)}{dot(182, 100, true, 15)}
    </>}
    {principle === 'echo' && <>
      <circle className="manifesto-wash" cx="180" cy="100" r="83" />
      {[30, 55, 80].map(r => <circle key={r} cx="180" cy="100" r={r} className="manifesto-line-faint" />)}
      <path d="m110 142 70-42 67-41" className="manifesto-line" />
      {dot(180, 100, true, 12)}{dot(110, 142)}{dot(247, 59)}
    </>}
    {principle === 'momentum' && <>
      <circle className="manifesto-wash" cx="180" cy="100" r="78" />
      <path d="M52 142h63c45 0 49-84 93-84h85m-18-17 18 17-18 17" className="manifesto-line" />
      <path d="M52 164h63c52 0 57-84 100-84h52" className="manifesto-line-faint" />
      {dot(68, 142)}{dot(176, 100, true, 13)}{dot(253, 58)}
    </>}
    {principle === 'legacy' && <>
      <circle className="manifesto-wash" cx="180" cy="100" r="78" />
      <path d="m180 45-64 110h128L180 45Zm0 55-64 55m64-55 64 55m-64-110v55" className="manifesto-line" />
      <path d="m66 100 50 55m128 0 50-55" className="manifesto-line-faint" />
      <circle cx="66" cy="100" r="9" className="manifesto-line-faint" strokeDasharray="3 4" />
      {dot(180, 45)}{dot(116, 155)}{dot(244, 155)}{dot(180, 100, true, 12)}{dot(294, 100)}
    </>}
  </svg>;
}

export function ChapterManifestoCard({ row, id, index, labels, preview = false }: {
  row: AwardSiteContent; id: ChapterPrincipleId; index: number; labels: AwardSiteContent; preview?: boolean;
}) {
  return <article id={`chapter-manifesto-${id}`} className={`manifesto-card manifesto-card-${id}`} data-cms-key={row.content_key}>
    <div className="manifesto-card-top"><span className="manifesto-number">{String(index + 1).padStart(2, '0')}</span><span className="manifesto-principle">{row.label}</span></div>
    <ChapterPrincipleGraphic principle={id} />
    <div className="manifesto-card-copy">
      <h3>{row.headline}</h3>
      {(row.subheadline || row.body) && <details className="manifesto-practices" open={preview || undefined}>
        <summary>{labels.label}<Plus size={16} aria-hidden="true" /></summary>
        {row.subheadline && <p className="manifesto-explanation">{row.subheadline}</p>}
        {row.body && <div className="manifesto-practice-copy"><ReactMarkdown>{row.body}</ReactMarkdown></div>}
      </details>}
      {labels.is_active && labels.headline && <Link className="manifesto-reference" to={`/principles#${id}`}>{labels.headline}<ArrowUpRight size={14} aria-hidden="true" /></Link>}
    </div>
  </article>;
}

export function ChapterManifestoHeading({ row }: { row: AwardSiteContent }) {
  return <header className="manifesto-heading" data-cms-key={row.content_key}>
    <p className="manifesto-eyebrow">{row.label}</p>
    <div><h2>{row.headline}</h2>{row.body && <p className="manifesto-introduction">{row.body}</p>}</div>
  </header>;
}

export function ChapterManifestoReflection({ row }: { row: AwardSiteContent }) {
  return <aside id="chapter-reflection" className="manifesto-reflection" data-cms-key={row.content_key}>
    <span className="manifesto-reflection-mark" aria-hidden="true">↗</span>
    <div><p className="manifesto-eyebrow">{row.label}</p><p className="manifesto-reflection-question">{row.headline}</p>{row.body && <p>{row.body}</p>}</div>
  </aside>;
}

export function ChapterManifestoView({ get, previewKey }: { get: GetContent; previewKey?: string }) {
  const intro = get('chapter_manifesto_intro'), labels = get('chapter_manifesto_labels');
  if (!intro.is_active) return null;
  return <section id="chapter-manifesto" className="chapter-manifesto" aria-label={intro.label || undefined}>
    <ChapterManifestoHeading row={intro} />
    <div className="manifesto-grid">
      {chapterPrincipleIds.map((id, index) => {
        const row = get(`chapter_manifesto_${id}`);
        return row.is_active ? <ChapterManifestoCard key={id} row={row} id={id} index={index} labels={labels} preview={previewKey === row.content_key} /> : null;
      })}
    </div>
    {labels.is_active && <div className="manifesto-caption" data-cms-key={labels.content_key}><p>{labels.body}</p>{labels.subheadline && <a href="#chapter-directory">{labels.subheadline}<ArrowDown size={16} aria-hidden="true" /></a>}</div>}
    {get('chapter_manifesto_reflection').is_active && <ChapterManifestoReflection row={get('chapter_manifesto_reflection')} />}
  </section>;
}

export default function ChapterManifesto() {
  const { get, previewKey } = useAwardSiteContent();
  return <ChapterManifestoView get={key => get(key) || chapterManifestoDefaults.get(key)!} previewKey={previewKey} />;
}

export function ChapterManifestoEntryPreview({ row }: { row: AwardSiteContent }) {
  const id = chapterPrincipleIds.find(id => row.content_key === `chapter_manifesto_${id}`);
  if (id) return <div className="chapter-manifesto manifesto-entry-preview"><ChapterManifestoCard row={row} id={id} index={chapterPrincipleIds.indexOf(id)} labels={chapterManifestoDefaults.get('chapter_manifesto_labels')!} preview /></div>;
  if (row.content_key === 'chapter_manifesto_reflection') return <div className="chapter-manifesto"><ChapterManifestoReflection row={row} /></div>;
  return <div className="chapter-manifesto manifesto-entry-preview"><p className="manifesto-eyebrow">{row.label}</p><h2>{row.headline}</h2>{row.subheadline && <p>{row.subheadline}</p>}{row.body && <p>{row.body}</p>}</div>;
}
