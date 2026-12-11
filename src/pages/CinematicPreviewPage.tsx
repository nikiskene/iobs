import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Plus, Minus } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import InstituteHeader from '../components/institute/InstituteHeader';
import InstituteFooter from '../components/institute/InstituteFooter';
import '../components/institute/instituteHome.css';
import '../components/institute/awardSite.css';
import ResponsivePublicImage from '../components/ResponsivePublicImage';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
import { useNearViewport } from '../hooks/useNearViewport';
import { usePublicChapters } from '../hooks/usePublicChapters';
import { listAcknowledgements } from '../lib/listAcknowledgements';
import { acknowledgementPreview, safeWebUrl, type AcknowledgementNomination } from '../lib/acknowledgements';
import { HOME_V3_SCALES, PRINCIPLE_KEYS } from '../content/homeV3Content';
import { principles, rays } from '../components/cinematic/content';
import SceneFilm from '../components/cinematic/SceneFilm';
import { useSceneChoreography } from '../components/cinematic/useSceneChoreography';
import './cinematicPreview.css';

const Pentad=lazy(()=>import('../components/cinematic/Pentad'));
gsap.registerPlugin(ScrollTrigger);
const questions=[['What can I','offer?'],['What can I','create?'],['What is my','influence?'],['What can my assets','set in motion?'],['What','outlasts me?']];
const contrasts=['Instead of “What’s in it for me?”','Instead of “What do I need to protect?”','Instead of “Who knows me?”','Instead of “What do I have?”','Beyond my life-achievement.'];

function Hero({motionless,paused,mobile,started,onControl,onDiscover}:{motionless:boolean;paused:boolean;mobile:boolean;started:boolean;onControl:()=>void;onDiscover:(event:MouseEvent<HTMLAnchorElement>)=>void}){
 return <section className="b-hero" aria-labelledby="b-title">
  <div className="b-film"><SceneFilm enabled={started&&!paused} motionless={motionless} mobile={mobile}/></div>
  <div className="b-hero-scrim"/>
  <div className="b-hero-copy"><p className="b-eyebrow">A different measure of success</p><h1 id="b-title">Let’s change<br/>what the world<br/>celebrates as<br/><span>success.</span></h1><div className="b-hero-bottom-copy"><p>Success is not the problem.<br/>Our definition of it is.</p><a className="b-text-link" href="#introduction" onClick={onDiscover}>Discover Beautiful Success <ArrowDown size={18}/></a></div></div>
  <div className="b-hero-base"><span>Institute of Beautiful Success</span><a href="#introduction" onClick={onDiscover} aria-label="Scroll to the introduction"><ArrowDown size={20}/></a><button type="button" onClick={onControl} aria-pressed={paused}>{paused||!started?<Play size={14}/>:<Pause size={14}/>} {!started?'Play film':paused?'Resume motion':'Pause motion'}</button></div>
 </section>;
}

function PublicStories({motionless,mobile}:{motionless:boolean;mobile:boolean}){
 const near=useNearViewport<HTMLDivElement>('600px');
 const [items,setItems]=useState<AcknowledgementNomination[]>([]);
 const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
 useEffect(()=>{
  if(!near.isNear)return;let live=true;
  void listAcknowledgements(0,3).then(({data,error})=>{if(!live)return;if(error){setStatus('error');return;}setItems(data||[]);setStatus('ready');}).catch(()=>{if(live)setStatus('error');});
  return()=>{live=false;};
 },[near.isNear]);
 useEffect(()=>{
  if(motionless||mobile||!items.length)return;
  const ctx=gsap.context(()=>{
   gsap.utils.toArray<HTMLElement>('.b-story-card').forEach((card,index)=>{
    const media=card.querySelector('.b-story-media');
    if(media)gsap.fromTo(media,{yPercent:-12},{yPercent:12,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:true,invalidateOnRefresh:true}});
    // Photographs and their captions enter as a single composition. Scroll
    // opens the spread directly; there is no delayed text-follow animation.
    const x=[-190,35,190][index%3],rotation=[-13,9,13][index%3];
    gsap.fromTo(card,{x,y:index===1?260:180,rotation},{x:0,y:0,rotation:0,ease:'none',scrollTrigger:{trigger:near.ref.current,start:'top bottom',end:'top 28%',scrub:true,invalidateOnRefresh:true}});
   });
  },near.ref);
  return()=>ctx.revert();
 },[items,motionless,mobile,near.ref]);
 return <div ref={near.ref} className="b-stories" aria-label="Public acknowledgements">
  {status==='loading'&&<p className="b-feed-status" role="status">Loading acknowledgements…</p>}
  {status==='error'&&<p className="b-feed-status" role="status">The stories could not be loaded. <a href="/acknowledgement">Visit the acknowledgements.</a></p>}
  {status==='ready'&&items.length===0&&<p className="b-feed-status">Explore the <a href="/acknowledgement">acknowledgements</a> to discover contributions through the five principles.</p>}
  {items.map((item,i)=><article key={item.id} className="b-story-card"><a href={`/acknowledgement?nomination=${encodeURIComponent(item.id)}`}>
   <div className="b-story-image"><div className="b-story-media">{safeWebUrl(item.image_url)?<ResponsivePublicImage src={item.image_url} sizes="(max-width:700px) 90vw, 32vw" alt="" loading="lazy"/>:<span className="b-story-no-image">{item.company_name}</span>}</div><span className="b-story-index">0{i+1}</span><span className="b-story-arrow"><ArrowUpRight size={22}/></span></div>
   <p className="b-story-ray">{HOME_V3_SCALES.find(r=>r.id===item.ray)?.label||item.ray}</p><h3>{item.company_name}</h3><p className="b-story-excerpt">{acknowledgementPreview(item)}</p>
  </a></article>)}
 </div>;
}

function ChapterInvitation({motionless,mobile}:{motionless:boolean;mobile:boolean}){
 const near=useNearViewport<HTMLDivElement>('800px');const {chapters,loading,error}=usePublicChapters(false,near.isNear);
 useEffect(()=>{
  if(motionless||mobile||!chapters.length)return;
  const ctx=gsap.context(()=>{
   gsap.utils.toArray<HTMLElement>('.b-chapter-card').forEach((card,index)=>{
    gsap.fromTo(card,{x:(index%2?-1:1)*120,y:150+(index%3)*45,rotation:(index%2?-1:1)*10},{x:0,y:0,rotation:0,ease:'none',scrollTrigger:{trigger:near.ref.current,start:'top bottom',end:'top 20%',scrub:true,invalidateOnRefresh:true}});
   });
  },near.ref);return()=>ctx.revert();
 },[chapters.length,motionless,mobile,near.ref]);
 return <section className="b-chapters b-wrap" id="chapters" aria-labelledby="b-chapters-title"><div className="b-section-top"><p className="b-eyebrow">Around the world</p><div><h2 id="b-chapters-title">A shared spirit.<br/><span>A local soul.</span></h2><p>Different places. Shared questions.<br/>A community exploring Beautiful Success in practice.</p></div><a className="b-text-link" href="/chapters">Meet our chapters <ArrowUpRight size={18}/></a></div><div className="b-chapter-grid" ref={near.ref}>
  {loading&&<p role="status">Loading chapters…</p>}{error&&<p role="status">The chapter photographs could not be loaded. <a href="/chapters">Explore the chapters.</a></p>}
  {chapters.map(chapter=><article className="b-chapter-card" key={chapter.id}><a href={`/chapters#chapter-${chapter.id}`}><div className="b-chapter-photo">{safeWebUrl(chapter.hero_image_url)?<ResponsivePublicImage src={chapter.hero_image_url} sizes="(max-width:700px) 90vw, 24vw" alt="" loading="lazy"/>:<span>{chapter.city}</span>}<span className="b-story-arrow"><ArrowUpRight size={22}/></span></div><h3>{chapter.city}</h3><p>{chapter.headline||chapter.name}</p></a></article>)}
 </div></section>;
}

export default function CinematicPreviewPage(){
 const root=useRef<HTMLDivElement>(null),story=useRef<HTMLDivElement>(null);
 const sculpture=useNearViewport<HTMLDivElement>('600px');
 const {get}=useAwardSiteContent();
 const [active,setActive]=useState(0),[visited,setVisited]=useState<number[]>([]),[entered,setEntered]=useState(false),[ray,setRay]=useState(0);
 const [paused,setPaused]=useState(false),[staticView,setStaticView]=useState(false);
 const [started,setStarted]=useState(false);
 const [cinematic,setCinematic]=useState(false);
 const [reduced,setReduced]=useState(false);
 const [mobile,setMobile]=useState(false);
 const motionless=paused||reduced;const still=motionless||mobile||staticView;
 const choose=useCallback((n:number)=>{setActive(n);setEntered(true);setVisited(v=>v.includes(n)?v:[...v,n]);},[]);
 useEffect(()=>{
  const media=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width: 700px)'),cinema=matchMedia('(min-width:1100px) and (min-height:740px)');const update=()=>{setReduced(media.matches);setMobile(phone.matches);setCinematic(cinema.matches);};update();media.addEventListener('change',update);phone.addEventListener('change',update);cinema.addEventListener('change',update);
  const scrolling=()=>setStarted(scrollY>5);addEventListener('scroll',scrolling,{passive:true});
  const old=document.title;document.title='Beautiful Success — A different measure';
  return()=>{media.removeEventListener('change',update);phone.removeEventListener('change',update);cinema.removeEventListener('change',update);removeEventListener('scroll',scrolling);document.title=old;};
 },[]);
 useSceneChoreography(root,cinematic,motionless);
 useEffect(()=>{
  if(motionless||!story.current)return;
  const tween=gsap.fromTo(story.current,{y:12,opacity:.35},{y:0,opacity:1,duration:.55,ease:'power2.out'});return()=>{tween.kill();};
 },[active,motionless]);
 const source=get(PRINCIPLE_KEYS[active]);const p=principles[active];
 const discover=(event:MouseEvent<HTMLAnchorElement>)=>{
  if(!cinematic||motionless)return;
  const track=root.current?.querySelector<HTMLElement>('.b-opening-track');if(!track)return;
  event.preventDefault();const start=track.getBoundingClientRect().top+scrollY;
  window.scrollTo({top:start+(track.offsetHeight-innerHeight)*.72,behavior:'smooth'});
 };
 function enter(){setEntered(v=>!v);setVisited(v=>v.includes(active)?v:[...v,active]);}
 const question=get(`light_question_${['offer','create','echo','momentum','legacy'][active]}`);
 return <div ref={root} className={`b-preview ${motionless?'b-motionless':''} ${cinematic&&!motionless?'b-cinematic':''}`}>
  <div className="b-site-chrome b-wrap"><InstituteHeader/></div>
  <main id="main-content">
   <div className="b-opening-track"><div className="b-opening"><Hero motionless={motionless} paused={paused} mobile={mobile} started={started} onDiscover={discover} onControl={()=>{if(!started)setStarted(true);else setPaused(v=>!v);}}/>
   <section className="b-intro b-wrap" id="introduction" aria-labelledby="b-intro-title" data-b-reveal><p className="b-eyebrow">01 / A different perspective</p><div><h2 id="b-intro-title">The more successful<br/>it becomes, the better<br/><span>the world becomes.</span></h2><div className="b-intro-bottom"><p>The Institute of Beautiful Success explores what our success makes possible—for people, society, the planet and what comes after us.</p><a className="b-text-link" href="/about">Meet the Institute <ArrowUpRight size={18}/></a></div></div></section>
   </div></div>
   <div className="b-proof-track"><div className="b-proof-scene"><div className="b-proof-surface"><section className="b-proof b-wrap" id="recognition" aria-labelledby="b-proof-title"><div className="b-section-top" data-b-reveal><p className="b-eyebrow">02 / See it in practice</p><div><h2 id="b-proof-title">Beautiful Success<br/><span>already exists.</span></h2><p>People and organizations changing<br/>what success makes possible.</p></div><a className="b-text-link" href="/acknowledgement">All acknowledgements <ArrowUpRight size={18}/></a></div><PublicStories motionless={motionless} mobile={mobile}/></section></div><div className="b-curtain-layer" aria-hidden="true"/></div></div>
   <div className="b-principles-track"><section className="b-principles" id="principles" aria-labelledby="b-principles-title">
    <div className="b-wrap b-principles-head" data-b-reveal><p className="b-eyebrow">03 / Understand what makes it beautiful</p><h2 id="b-principles-title">A better question.<br/><span>A different possibility.</span></h2><p>Five principles. Five ways to look at the difference our success makes.</p></div>
    <div className="b-principles-chapter"><div className="b-principles-tabs b-wrap" role="group" aria-label="Choose a principle">{principles.map((item,i)=><button type="button" key={item.name} aria-pressed={active===i} onClick={()=>choose(i)}><span>0{i+1}</span><strong>{item.name}</strong><span className="b-explored" aria-label={visited.includes(i)?'Explored':'Not yet explored'}>{visited.includes(i)?'●':'○'}</span></button>)}</div>
    <div className="b-principles-stage b-wrap" onKeyDown={e=>{if(e.key==='ArrowRight'){e.preventDefault();choose((active+1)%5);}if(e.key==='ArrowLeft'){e.preventDefault();choose((active+4)%5);}}}>
     <div className="b-object" ref={sculpture.ref}><span className="b-object-word" aria-hidden="true">{p.name}</span>{still||!sculpture.isNear?<button type="button" className="b-static-sculpture" aria-label="Activate next principle" onClick={()=>choose((active+1)%5)}><div className="b-pentad" aria-hidden="true"><img src="/cinematic/principles-still.svg" alt="" loading="lazy" width="900" height="700"/></div></button>:<Suspense fallback={<div className="b-pentad"><img src="/cinematic/principles-still.svg" alt="" loading="lazy" width="900" height="700"/></div>}><Pentad active={active} visited={visited} still={false} onSelect={choose} entered={entered}/></Suspense>}<div className="b-object-caption"><span>{mobile?'Tap to explore':'Move to explore · Click to choose'}</span><button type="button" aria-pressed={staticView} onClick={()=>setStaticView(v=>!v)}>{staticView?'Enable motion':'Still view'}</button></div></div>
     <div className="b-principle-copy" ref={story} aria-live="polite" aria-atomic="true"><p className="b-eyebrow">0{active+1} / {p.name}</p><h3><span>{question?.label||questions[active][0]}</span><strong>{(question?.headline||questions[active][1]).replace(/\?$/,'')}{!question?.subheadline&&<span className="b-question-mark">?</span>}</strong>{question?.subheadline&&<span>{question.subheadline}<span className="b-question-mark">?</span></span>}</h3><p className="b-contrast">{question?.body||contrasts[active]}</p><button className="b-principle-expand" type="button" aria-expanded={entered} aria-controls="b-principle-detail" onClick={enter}>{entered?'Close the principle':`Explore ${p.name.toLowerCase()}`}{entered?<Minus size={20}/>:<Plus size={20}/>}</button>{entered&&<div id="b-principle-detail" className="b-principle-detail"><p>{source?.body||source?.subheadline||p.body}</p><a className="b-text-link" href={`/principles#${PRINCIPLE_KEYS[active]}`}>Read the principles <ArrowUpRight size={16}/></a></div>}<div className="b-turn"><button type="button" aria-label="Previous principle" onClick={()=>choose((active+4)%5)}><ArrowLeft size={20}/></button><span>0{active+1} <span>/ 05</span></span><button type="button" aria-label="Next principle" onClick={()=>choose((active+1)%5)}><ArrowRight size={20}/></button></div></div>
    </div>
    </div>
    {visited.length===5&&<p className="b-complete-note b-wrap" role="status">Five perspectives. One shared possibility.</p>}
   </section></div>
   <div className="b-rays-track"><div className="b-rays-scene">
   <section className="b-rays" id="perspective" aria-labelledby="b-rays-title"><div className="b-wrap b-rays-head" data-b-reveal><p className="b-eyebrow">04 / Widen the perspective</p><h2 id="b-rays-title">How far does<br/><span>your success reach?</span></h2><p>Seven Rays of Impact.<br/>From ourselves to the world we share—and beyond.</p></div><div className="b-rays-experience b-wrap"><div className="b-perspective-image" aria-hidden="true" style={{'--ray':ray,'--lens-base':`${19+ray*3}%`,'--photo-scale':1.65-ray*.105} as CSSProperties}><div className="b-perspective-parallax"><div className="b-perspective-photo"><SceneFilm enabled={started&&!paused} motionless={motionless} mobile={mobile}/></div></div><div className="b-perspective-aperture"/><div className="b-perspective-dot"/><div className="b-perspective-frame"/><span className="b-perspective-caption">One world. More than one perspective.</span></div><div className="b-ray-copy" aria-live="polite"><p className="b-eyebrow">Perspective 0{ray+1} / 07</p><h3>{rays[ray][0]}</h3><p className="b-ray-statement">{rays[ray][1]}</p><p>{rays[ray][2]}</p><button className="b-text-link" type="button" onClick={()=>setRay(v=>(v+1)%7)}>{ray===6?'Begin again':'Expand your perspective'}<ArrowRight size={18}/></button></div></div><div className="b-rays-nav b-wrap" role="group" aria-label="Choose a ray of impact">{rays.map(([label],i)=><button type="button" key={label} aria-pressed={ray===i} onClick={()=>setRay(i)}><span>0{i+1}</span>{label}</button>)}</div><p className="b-scale-note b-wrap">Scale is not score. The rays describe how far a contribution reaches; the principles help us understand what it makes possible.</p></section>
   <div className="b-mosaic-layer" aria-hidden="true"/></div></div>
   <section className="b-participate b-wrap" id="participate" aria-labelledby="b-participate-title" data-b-reveal><p className="b-eyebrow">05 / Help change what we celebrate</p><div className="b-participate-head"><h2 id="b-participate-title">What would<br/><span>you celebrate?</span></h2><div><p>Recognize a contribution.<br/>Share a perspective.<br/>Bring Beautiful Success into view.</p><a className="b-primary-link" href="/acknowledgement/nominate">Make an acknowledgement <ArrowUpRight size={20}/></a></div></div></section>
   <section className="b-voices-invite b-wrap" aria-labelledby="b-voices-title"><p className="b-eyebrow">Beautiful Success, in your words</p><div><h2 id="b-voices-title">What is your definition<br/>of Beautiful Success?</h2><p>A minute of your perspective. A world of possibility.</p><a className="b-primary-link" href="/voices#record">Share your definition <ArrowUpRight size={20}/></a><a className="b-text-link" href="/voices">Explore the voices <ArrowUpRight size={18}/></a></div></section>
   <ChapterInvitation motionless={motionless} mobile={mobile}/>
  </main>
  <div className="b-site-footer b-wrap"><InstituteFooter/></div>
 </div>;
}
