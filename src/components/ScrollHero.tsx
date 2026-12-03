import { Plus } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import SeamlessWaves from './SeamlessWaves';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
import { PRINCIPLE_KEYS, HOME_V3_SCALES } from '../content/homeV3Content';
import { safeWebUrl } from '../lib/acknowledgements';

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const blend = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };
export default function ScrollHero() {
 const { get, translate: tr } = useAwardSiteContent();
 const hero = get('light_hero'), principles = get('light_principles'), scaleCopy = get('light_scale');
 const [scale, setScale] = useState(0);
 const heroSentences = (hero?.body || '').split(/(?<=[.!?؟。])\s+/u);
 const beyond = get('light_beyond_label');
 const currentScale = get(`hero_${['me','community','team','company','country','world','universe'][scale]}`);
 const root = useRef<HTMLDivElement>(null);
 const [enhanced, setEnhanced] = useState(false);
 const [progress, setProgress] = useState(0);
 const [active, setActive] = useState(0);
 const panels = useRef<(HTMLDivElement | null)[]>([]);
 useEffect(() => {
  const media = matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)');
  const updateMedia = () => setEnhanced(media.matches);
  updateMedia(); media.addEventListener('change', updateMedia);
  return () => media.removeEventListener('change', updateMedia);
 }, []);
 useEffect(() => {
  if (!enhanced) return;
  let frame = 0;
  const measure = () => {
   frame = 0; const element = root.current; if (!element) return;
   const travel = Math.min(element.offsetHeight - innerHeight, innerHeight * 2.4);
   const p = clamp(-element.getBoundingClientRect().top / Math.max(1, travel)) * 2;
   setProgress(p); setActive(p < .8 ? 0 : p < 1.8 ? 1 : 2);
  };
  const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
  measure(); addEventListener('scroll', schedule, {passive:true}); addEventListener('resize', schedule);
  return () => { cancelAnimationFrame(frame); removeEventListener('scroll', schedule); removeEventListener('resize', schedule); };
 }, [enhanced]);
 useEffect(() => {
  panels.current.forEach((panel,index) => {
   if (enhanced && index !== active) panel?.setAttribute('inert',''); else panel?.removeAttribute('inert');
  });
 }, [active, enhanced]);
 useEffect(() => {
  if (!enhanced || !['#opening','#principles','#scale-of-impact'].includes(location.hash)) return;
  const target = root.current?.querySelector(location.hash);
  const frame = requestAnimationFrame(() => target?.scrollIntoView({behavior:'instant'}));
  return () => cancelAnimationFrame(frame);
 }, [enhanced]);
 const opacity = [1-blend((progress-.65)/.15), blend((progress-.8)/.2)*(1-blend((progress-1.65)/.15)), blend((progress-1.8)/.2)];
 const sceneStyle = (index:number):CSSProperties => enhanced ? {opacity:opacity[index], transform:`translateY(${(index-progress)*36}px)`} : {};
 const scenes = [
  <>
      <section className="scroll-intro">
        <div className="light-opening-copy">
          <p className="light-eyebrow">{hero?.label}</p>
          <h1>{hero?.headline}</h1>
          <div className="light-opening-bottom"><p>{heroSentences.map((sentence,index)=><span className="scroll-hero-sentence" key={index}>{sentence}{index < heroSentences.length-1 ? ' ' : ''}</span>)}</p><a className="light-link" href="#principles">{hero?.subheadline}</a></div>
        </div>
      </section>
  </>,
  <>
      {principles?.is_active && <section data-cms-key="light_principles"   className="light-section light-principles-section">
        <div className="light-section-head"><p className="light-eyebrow">{principles.label}</p><h2>{principles.headline}</h2><p>{principles.body}</p></div>
        <div className="light-principles-list">{PRINCIPLE_KEYS.map(key => {
          const item = get(key);
          if (!item?.is_active) return null;
          const question = get(`light_question_${['offer','create','echo','momentum','legacy'][PRINCIPLE_KEYS.indexOf(key)]}`);
          return <details key={key} className="light-principle-row"><summary><h3 className="light-question-design"><span>{question?.label}</span><strong>{question?.headline}</strong><span>{question?.subheadline || '\u00a0'}</span></h3><p className="light-question-contrast">{question?.body}</p><span className="light-expand" aria-label={tr('More')}><Plus size={16} strokeWidth={1.5} aria-hidden="true" /></span></summary><div className="light-principle-answer"><h4>{item.label}</h4><p>{item.body || item.subheadline || item.headline}</p><Link className="light-link" to={`/principles#${key}`}>{principles.subheadline}</Link></div></details>;
        })}</div>
      </section>}
  </>,
  <>
      <section data-cms-key="light_scale"  className="light-section light-scale">
        <div className="light-section-head"><p className="light-eyebrow">{tr('Scales of impact')}</p><h2>{scaleCopy?.headline}</h2><p>{scaleCopy?.subheadline}</p></div>
        <div className="light-scale-options" role="group" aria-label={tr('Scale of impact')}>{HOME_V3_SCALES.map((item, index) => <button key={item.id} type="button" aria-label={tr(item.label)} aria-pressed={scale === index} onClick={() => setScale(index)}><span className="light-ray-label"><span className="light-ray-prefix">{index === 6 ? '\u00a0' : tr(item.label).split(' ').slice(0, -1).join(' ') || '\u00a0'}</span><strong>{index === 6 ? beyond?.label || tr('BEYOND') : tr(item.label).split(' ').slice(-1)[0]}</strong><span className="light-ray-suffix">{index === 6 ? beyond?.headline || tr('OUR WORLD') : '\u00a0'}</span></span></button>)}</div>
        <div className="light-scale-response" aria-live="polite"><h3>{currentScale?.headline}</h3><p>{scaleCopy?.body}</p></div>
      </section>
  </>
 ];
 const navigation = get('light_scene_navigation');
 const labels = [navigation?.label || tr('measure'), navigation?.headline || tr('principles'), navigation?.subheadline || tr('scale')];
 const ids = ['opening','principles','scale-of-impact'];
 return <div ref={root} className={`scroll-hero ${enhanced?'is-enhanced':'is-static'}`}>
  {enhanced && ids.map((id,index)=><span key={id} id={id} className="scroll-scene-anchor" style={{top:`${index*120}svh`}} />)}
  <div className="scroll-hero-stage">
   <div className="scroll-hero-film"><SeamlessWaves source={safeWebUrl(hero?.media_url || '')} image={safeWebUrl(hero?.media_path || '')} startOnScroll /></div>
   <nav className="scroll-scene-nav" aria-label={tr('Page chapters')}>
    <span className="scroll-nav-track" aria-hidden="true"><i style={{transform:`translateY(${progress*50}px)`}} /></span>
    {labels.map((label,index)=><a key={ids[index]} href={`#${ids[index]}`} aria-current={active===index?'step':undefined}>{label}</a>)}
   </nav>
   <div className="scroll-scenes">{scenes.map((scene,index)=><div key={ids[index]} ref={element=>{panels.current[index]=element;}} id={enhanced?undefined:ids[index]} className={`scroll-scene scroll-scene-${index}`} style={sceneStyle(index)} aria-hidden={enhanced && active!==index}>{scene}</div>)}</div>
   <p className="scroll-hero-claim">{get('light_hero_claim')?.headline}</p>
   <a className="scroll-hero-next" href={active<2?`#${ids[active+1]}`:'#the-principle'}>{navigation?.body || tr('Scroll to explore')} <span aria-hidden="true">↓</span></a>
  </div>
 </div>;
}
