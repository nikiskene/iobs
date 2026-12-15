import AcknowledgementCard from '../../components/homepage/AcknowledgementCard';
import { Children, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import InstituteLogo from '../../components/InstituteLogo';
import ResponsivePublicImage from '../../components/ResponsivePublicImage';
import { useAuth } from '../../hooks/useAuth';
import { useNearViewport } from '../../hooks/useNearViewport';
import { usePublicChapters } from '../../hooks/usePublicChapters';
import { useCmsRevision } from '../../hooks/useCmsRevision';
import { listAcknowledgements } from '../../lib/listAcknowledgements';
import { safeWebUrl, type AcknowledgementNomination } from '../../lib/acknowledgements';
import { supabase } from '../../lib/supabase';
import type { Voice } from '../../lib/voices';
import { principles } from '../../components/cinematic/content';
import { homepagePrinciple } from '../../content/homepagePrinciples';
import { homeSections } from '../../content/homepageSchema';
import {useAwardSiteContent} from '../../providers/AwardSiteContentProvider';
import {homepageEntryMap} from '../../content/homepageSchema';
import { HomeAction, HomeHeading, HomeMarkdown, HomePrincipleSummary, HomeTitle, safeHomeDestination, useHomepageContent } from '../../components/homepage/HomepageBlocks';
import './scrollPreview.css';
import HomepageImage from './HomepageImage';
const FramedVoice=lazy(()=>import('../../components/voices/FramedVoice'));
const QuietBeau=lazy(()=>import('../quiet/QuietBeau'));
function More({label='Read more',children}:{label?:string;children:ReactNode}){return <details className="b1-more"><summary>{label}<span aria-hidden="true">+</span></summary><div className="b1-more-content">{children}</div></details>;}
function Rail({id,labels,children}:{id:string;labels:string[];children:ReactNode}){
 const track=useRef<HTMLDivElement>(null),[active,setActive]=useState(0),[overview,setOverview]=useState(false);const panels=Children.toArray(children);
 useEffect(()=>{Array.from(track.current?.children||[]).forEach((panel,i)=>{if(i!==active)panel.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(detail=>{detail.open=false;});});},[active]);
 function go(index:number){const el=track.current;const child=el?.children[index] as HTMLElement|undefined;if(el&&child)el.scrollTo({left:child.offsetLeft-el.offsetLeft,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
 function update(){const el=track.current;if(!el)return;let nearest=0,distance=Infinity;Array.from(el.children).forEach((child,i)=>{const d=Math.abs((child as HTMLElement).offsetLeft-el.offsetLeft-el.scrollLeft);if(d<distance){nearest=i;distance=d;}});setActive(nearest);}
 return <div className="b1-rail"><div className="b1-rail-tools"><p aria-live="polite" aria-atomic="true"><strong>{labels[active]||'Collection'}</strong><span>{panels.length?`${String(active+1).padStart(2,'0')} / ${String(panels.length).padStart(2,'0')}`:'0 items'}</span></p><div>{labels.length>7&&<button type="button" aria-expanded={overview} aria-controls={`${id}-index`} onClick={()=>setOverview(v=>!v)}>{overview?'Close index':'View all'}</button>}<button type="button" aria-label={`Previous ${id} panel`} disabled={active===0} onClick={()=>go(active-1)}><ArrowLeft size={18}/></button><button type="button" aria-label={`Next ${id} panel`} disabled={active>=panels.length-1} onClick={()=>go(active+1)}><ArrowRight size={18}/></button></div></div>
 {(labels.length<=7||overview)&&<nav id={`${id}-index`} className={`b1-panel-index ${overview?'b1-index-expanded':''}`} aria-label={`Choose ${id} panel`}>{labels.map((label,i)=><button type="button" key={`${label}-${i}`} aria-current={active===i?'true':undefined} onClick={()=>{go(i);setOverview(false);}}>{label}</button>)}</nav>}
 <div ref={track} id={`${id}-panels`} className="b1-track" role="region" aria-label={`${id} · browse sideways`} tabIndex={0} onScroll={update} onKeyDown={e=>{if(e.target!==e.currentTarget)return;if(e.key==='ArrowRight'){e.preventDefault();go(Math.min(active+1,panels.length-1));}if(e.key==='ArrowLeft'){e.preventDefault();go(Math.max(0,active-1));}}}>{panels.map((panel,i)=><div className="b1-panel" key={labels[i]||i} role="group" aria-roledescription="slide" aria-label={`${i+1} of ${panels.length}: ${labels[i]}`}>{panel}</div>)}</div></div>;
}
function Ocean(){const row=useHomepageContent()('light_hero');const poster=safeWebUrl(row.media_path||'')||'/quiet/ocean-poster.jpg';const source=safeWebUrl(row.media_url||'')||'/quiet/ocean.mp4';const film=useRef<HTMLVideoElement>(null),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{const q=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(q.matches);change();q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 useEffect(()=>{const update=()=>{if(document.hidden||paused||reduced)film.current?.pause();else void film.current?.play().catch(()=>setPaused(true));};update();document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update);},[paused,reduced]);
 if(!row.is_active)return null;
 return <section data-cms-key="light_hero" className="b1-ocean" aria-labelledby="b1-title"><img src={poster} alt="Ocean waves reaching an open coastline" fetchPriority="high"/>{!failed&&!reduced&&<video ref={film} src={source} poster={poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" onError={()=>setFailed(true)}/>}<div className="b1-ocean-shade"/><div className="b1-ocean-copy"><p className="b1-eyebrow">{row.label}</p><h1 id="b1-title"><HomeTitle text={row.headline}/></h1><p className="b1-multiline">{row.body}</p></div><div className="b1-ocean-bottom"><a href="#institute">{row.subheadline} <ArrowDown size={17}/></a>{!reduced&&!failed&&<button type="button" aria-label={paused?'Play ocean film':'Pause ocean film'} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}</div></section>;
}
export default function ScrollPreviewPage(){
 const get=useHomepageContent();
 const {previewKey}=useAwardSiteContent();
 useEffect(()=>{
   if(!previewKey)return;const frame=requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const entry=homepageEntryMap.get(previewKey);const target=document.querySelector<HTMLElement>(`[data-cms-key="${previewKey}"]`)||document.getElementById(entry?.anchor||'');if(!target)return;
    const detail=target.closest('details');if(detail)detail.open=true;
    const panel=target.closest<HTMLElement>('.b1-panel');const track=target.closest<HTMLElement>('.b1-track');if(panel&&track)track.scrollLeft=panel.offsetLeft-track.offsetLeft;
    window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top-95,behavior:'instant'});
   }));return()=>cancelAnimationFrame(frame);
 },[previewKey]);
 useEffect(()=>{if(!previewKey)return;const stop=(event:MouseEvent)=>{if((event.target as Element).closest?.('a')){event.preventDefault();event.stopPropagation();}};document.addEventListener('click',stop,true);const robots=document.createElement('meta');robots.name='robots';robots.content='noindex,nofollow';document.head.append(robots);return()=>{document.removeEventListener('click',stop,true);robots.remove();};},[previewKey]);
 const revision=useCmsRevision();
 const homepagePrinciples=principles.map(p=>homepagePrinciple(p,get(`light_question_${p.name.toLowerCase()}`))).filter(p=>p.active);
 const {user,profile}=useAuth();const name=profile?.full_name?.trim()||profile?.profile_name?.trim()||'Your profile';
 const ackNear=useNearViewport<HTMLElement>('650px'),chapterNear=useNearViewport<HTMLElement>('500px'),voiceNear=useNearViewport<HTMLElement>('600px'),beauNear=useNearViewport<HTMLElement>('100px');
 const {chapters,loading:chapterLoading,error:chapterError}=usePublicChapters(false,chapterNear.isNear);
 const [stories,setStories]=useState<AcknowledgementNomination[]>([]),[storyState,setStoryState]=useState('loading'),[voices,setVoices]=useState<Voice[]>([]),[voiceState,setVoiceState]=useState('loading'),[retry,setRetry]=useState(0),[activeSection,setActiveSection]=useState('');
 useEffect(()=>{document.title='Institute of Beautiful Success · A different measure of success';},[]);
 const layoutSignature=homeSections.map(([,key])=>`${key}:${get(key).is_active}:${get(key).display_order}`).join('|');
 useEffect(()=>{const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)setActiveSection(entry.target.id);});},{rootMargin:'-20% 0px -65% 0px'});document.querySelectorAll('.b1-section').forEach(el=>observer.observe(el));return()=>observer.disconnect();},[layoutSignature]);
 useEffect(()=>{if(!ackNear.isNear)return;let live=true;async function load(){setStoryState('loading');const all:AcknowledgementNomination[]=[];try{for(let offset=0;;){const {data,error}=await listAcknowledgements(offset,24);if(!live)return;if(error)throw error;const page=(data||[]) as AcknowledgementNomination[];const seen=new Set(all.map(s=>s.id));const fresh=page.filter(s=>!seen.has(s.id));all.push(...fresh);setStories([...all]);if(page.length<24||!fresh.length)break;offset+=page.length;}setStoryState('ready');}catch{if(live)setStoryState('error');}}void load();return()=>{live=false;};},[ackNear.isNear,retry,revision]);
 useEffect(()=>{if(!voiceNear.isNear)return;let live=true;setVoiceState('loading');void Promise.resolve(supabase.rpc('list_public_web_voices')).then(({data,error})=>{if(!live)return;setVoices(data||[]);setVoiceState(error?'error':'ready');}).catch(()=>{if(live)setVoiceState('error');});return()=>{live=false;};},[voiceNear.isNear,retry,revision]);
 useEffect(()=>{
  let target:string|null=null,until=0,frame=0;
  const align=()=>{if(!target||performance.now()>until)return;const element=document.getElementById(target);if(element)window.scrollTo({top:window.scrollY+element.getBoundingClientRect().top-78,behavior:'instant'});};
  const start=(id:string)=>{target=id;until=performance.now()+2000;cancelAnimationFrame(frame);frame=requestAnimationFrame(align);};
  const click=(event:MouseEvent)=>{const a=(event.target as Element).closest?.('a[href^="#"]');if(a)start(decodeURIComponent(a.getAttribute('href')!.slice(1)));};
  const cancel=()=>{target=null;};
  const observer=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(align);});observer.observe(document.querySelector('.b1-site')!);
  document.addEventListener('click',click);window.addEventListener('wheel',cancel,{passive:true});window.addEventListener('touchstart',cancel,{passive:true});window.addEventListener('keydown',cancel);
  if(window.location.hash)start(decodeURIComponent(window.location.hash.slice(1)));
  return()=>{observer.disconnect();cancelAnimationFrame(frame);document.removeEventListener('click',click);window.removeEventListener('wheel',cancel);window.removeEventListener('touchstart',cancel);window.removeEventListener('keydown',cancel);};
 },[]);
 const profileTo=safeHomeDestination(get(user?'light_home_action_member_profile':'light_home_action_login').subheadline)||'/login';
 const sections=[...homeSections].filter(([,key])=>get(key).is_active).sort((a,b)=>get(a[1]).display_order-get(b[1]).display_order);
 const institute=['introduction','approach','invitation'].filter(id=>get(`light_home_institute_${id}`).is_active);
 const homeRays=Array.from({length:7},(_,i)=>({row:get(`light_home_ray_${i+1}`),index:i})).filter(({row})=>row.is_active);
 const voiceCopy=get('light_home_voice_card');
 const renderSection=(id:string)=>{
  switch(id){
   case 'institute':return <Rail id="Institute" labels={institute.map(id=>get(`light_home_institute_${id}`).label||'')}>
    {institute.map((id,i)=>{const row=get(`light_home_institute_${id}`);return <article className="b1-reading" key={id} data-cms-key={row.content_key}><p className="b1-eyebrow">0{i+1} / {get('light_home_institute').label}</p><HomepageImage slot={`institute_${id}`}/><h3>{row.headline}</h3><p className="b1-panel-lead">{row.subheadline}</p><More><HomeMarkdown text={row.body}/></More><div className="b1-actions">{id==='invitation'?<><HomeAction id="institute_acknowledgements"/><HomeAction id="institute_nominate"/></>:<HomeAction id={id==='approach'?'institute_principles':'institute_practice'}/>}</div></article>;})}
   </Rail>;
   case 'acknowledgements':return <>
    {storyState==='loading'&&<p className="b1-status" role="status">Loading the collection…</p>}
    {storyState==='error'&&<p className="b1-status" role="alert">The collection could not be fully loaded. <button onClick={()=>setRetry(v=>v+1)}>Try again</button> or <Link to="/acknowledgement">open acknowledgements</Link>.</p>}
    {storyState==='ready'&&!stories.length&&<p className="b1-status">The first acknowledgements will appear here.</p>}
    {stories.length>0&&<Rail id="Acknowledgements" labels={stories.map(s=>s.company_name)}>{stories.map(story=><AcknowledgementCard key={story.id} story={story}/>)}</Rail>}
    <div className="b1-section-links"><HomeAction id="ack_collection"/><HomeAction id="ack_nominate"/></div>
   </>;
   case 'principles':return <><HomepageImage slot="principles"/><Rail id="Principles" labels={homepagePrinciples.map(p=>p.name)}>{homepagePrinciples.map((p,i)=>{const reading=get(`light_home_reading_${p.id}`);return <article className="b1-reading b1-principle" key={p.id} data-cms-key={`light_question_${p.id}`}><HomePrincipleSummary row={get(`light_question_${p.id}`)} index={i}/>{reading.is_active&&<More label={reading.headline||'Explore this principle'}><div data-cms-key={reading.content_key}><HomeMarkdown text={reading.body}/></div></More>}</article>;})}</Rail></>;
   case 'rays':return <><HomepageImage slot="rays"/><Rail id="Rays" labels={homeRays.map(({row})=>row.label||'')}>{homeRays.map(({row,index})=><article className="b1-ray" key={row.content_key} data-cms-key={row.content_key}><p className="b1-eyebrow">Ray 0{index+1} / 07</p><h3>{row.label}</h3><div className="b1-ray-line"><span style={{width:`${(index+1)/7*100}%`}}/></div><p className="b1-ray-statement">{row.headline}</p><More label="Explore this perspective"><p className="b1-ray-question">{row.subheadline}</p><div className="b1-ray-note"><HomeMarkdown text={row.body}/></div><HomeAction id="ray_principles"/></More></article>)}</Rail></>;
   case 'chapters':return <><HomepageImage slot="chapters"/>{chapterLoading&&<p className="b1-status" role="status">Loading chapters…</p>}{chapterError&&<p className="b1-status" role="alert">Chapters could not be loaded. <Link to="/chapters">Open the chapter directory</Link>.</p>}{chapters.length>0&&<Rail id="Chapters" labels={chapters.map(c=>c.city)}>{chapters.map(c=><article className="b1-story" key={c.id}>{safeWebUrl(c.hero_image_url)&&<div className="b1-chapter-image"><ResponsivePublicImage src={c.hero_image_url} sizes="(max-width:760px) 85vw, 65vw" alt={c.city}/></div>}<div className="b1-story-copy"><p className="b1-eyebrow">{c.name}</p><h3>{c.city}</h3><p>{c.headline}</p><More label="About this chapter"><p>{c.description}</p></More><HomeAction id="chapter" destination={`${get('light_home_action_chapter').subheadline||'/chapters'}#chapter-${c.id}`}/></div></article>)}</Rail>}</>;
   case 'voices':return <>
    {voiceState==='loading'&&<p className="b1-status" role="status">Loading films…</p>}{voiceState==='error'&&<p className="b1-status" role="alert">Films could not be loaded. <button onClick={()=>setRetry(v=>v+1)}>Try again</button>.</p>}{voiceState==='ready'&&!voices.length&&<p className="b1-status">The first approved films will appear here.</p>}
    {voices.length>0&&<Rail id="Voices" labels={voices.map(v=>v.speaker_name)}>{voices.map(v=><div className="b1-voice-panel" key={v.id}><Suspense fallback={<p role="status">Opening film…</p>}><FramedVoice voice={v}/></Suspense><div><p className="b1-eyebrow">{voiceCopy.label}</p><h3>{v.speaker_name}</h3><p>{voiceCopy.body}</p></div></div>)}</Rail>}<div className="b1-section-links"><HomeAction id="voices_all"/><HomeAction id="voices_record"/></div>
   </>;
   case 'youros':return <><HomepageImage slot="youros"/><HomeAction id="youros" className="b1-big-link"/></>;
   case 'beau':return <><HomepageImage slot="beau"/>{beauNear.isNear&&<div className="b1-beau"><Suspense fallback={<p role="status">Opening BEAU…</p>}><QuietBeau homepage preview={!!previewKey}/></Suspense></div>}</>;
   case 'profile':return user?<HomeAction id="member_profile" className="b1-big-link"/>:<HomeAction id="login" className="b1-big-link"/>;
   default:return null;
  }
 };
 return <div className="b1-site" data-cms-preview={previewKey?'true':undefined}><a className="b1-skip" href="#institute">Skip to the Institute</a>
  <header className="b1-header"><Link to="/" aria-label="IOBS · Back to the ocean"><InstituteLogo tone="positive"/></Link><span data-cms-key="light_home_header">{get('light_home_header').headline}</span><Link to={profileTo}>{user?name:get('light_home_action_login').headline}<ArrowUpRight size={13}/></Link></header>
  <nav className="b1-navigation" aria-label="Explore the Institute">{sections.map(([id])=><a key={id} href={`#${id}`} aria-current={activeSection===id?'location':undefined}>{id==='profile'&&user?name:get(`light_home_nav_${id}`).headline}</a>)}</nav>
  <main><Ocean/>{sections.map(([id,slot],index)=><section key={id} id={id} ref={id==='acknowledgements'?ackNear.ref:id==='chapters'?chapterNear.ref:id==='voices'?voiceNear.ref:id==='beau'?beauNear.ref:undefined} className={`b1-section b1-${id}-section`}>
   {id==='profile'&&user?<div className="b1-section-heading"><p className="b1-eyebrow">{String(index+1).padStart(2,'0')} / {name}</p><div><h2><HomeTitle text={get('light_home_member_profile').headline?.split('{name}').join(name)||null}/></h2><p>{get('light_home_member_profile').body}</p></div></div>:<HomeHeading slot={slot} number={String(index+1).padStart(2,'0')}/>}{renderSection(id)}
  </section>)}</main>
  <footer id="footer" className="b1-footer"><InstituteLogo tone="positive"/>{get('light_footer').is_active&&<p data-cms-key="light_footer" className="b1-multiline">{get('light_footer').headline}</p>}<div>{['onepage','partners','contact','legal','top'].map(id=><HomeAction key={id} id={id}/>)}</div><small>© {new Date().getFullYear()} {get('light_footer').label}</small></footer>
 </div>;
}
