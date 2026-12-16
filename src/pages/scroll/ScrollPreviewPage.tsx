import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, Pause, Play } from 'lucide-react';
import InstituteLogo from '../../components/InstituteLogo';
import { safeWebUrl } from '../../lib/acknowledgements';
import { homeSections, homeSectionOrder } from '../../content/homepageSchema';
import {useAwardSiteContent} from '../../providers/AwardSiteContentProvider';
import {homepageEntryMap} from '../../content/homepageSchema';
import { HomeAction, HomeHeading, HomeMarkdown, HomeTitle, useHomepageContent } from '../../components/homepage/HomepageBlocks';
import './scrollPreview.css';
import './experienceHome.css';
import {ExperienceFestival,ExperienceMilestones} from '../../components/homepage/ExperienceFestival';
import HomepageImage from './HomepageImage';
import HomepageAccount from '../../components/homepage/HomepageAccount';
import HomepagePartners from '../../components/homepage/HomepagePartners';
import {useNominationMode} from '../../providers/NominationModeProvider';
function More({label='Read more',children}:{label?:string;children:ReactNode}){return <details className="b1-more"><summary>{label}<span aria-hidden="true">+</span></summary><div className="b1-more-content">{children}</div></details>;}
function Ocean(){const row=useHomepageContent()('light_hero');const poster=safeWebUrl(row.media_path||'')||'/quiet/ocean-poster.jpg';const source=safeWebUrl(row.media_url||'')||'/quiet/ocean.mp4';const film=useRef<HTMLVideoElement>(null),[paused,setPaused]=useState(false),[reduced,setReduced]=useState(false),[failed,setFailed]=useState(false);
 useEffect(()=>{const q=window.matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(q.matches);change();q.addEventListener('change',change);return()=>q.removeEventListener('change',change);},[]);
 useEffect(()=>{const update=()=>{if(document.hidden||paused||reduced)film.current?.pause();else void film.current?.play().catch(()=>setPaused(true));};update();document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update);},[paused,reduced]);
 if(!row.is_active)return null;
 return <section data-cms-key="light_hero" className="b1-ocean" aria-labelledby="b1-title"><img src={poster} alt="Ocean waves reaching an open coastline" fetchPriority="high"/>{!failed&&!reduced&&<video ref={film} src={source} poster={poster} autoPlay muted loop playsInline preload="metadata" aria-hidden="true" onError={()=>setFailed(true)}/>}<div className="b1-ocean-shade"/><div className="b1-ocean-copy"><p className="b1-eyebrow">{row.label}</p><h1 id="b1-title"><HomeTitle text={row.headline}/></h1><p className="b1-multiline">{row.body}</p></div><div className="b1-ocean-bottom"><a href="#institute">{row.subheadline} <ArrowDown size={17}/></a>{!reduced&&!failed&&<button type="button" aria-label={paused?'Play ocean film':'Pause ocean film'} onClick={()=>setPaused(v=>!v)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}</div></section>;
}
export default function ScrollPreviewPage(){
 const get=useHomepageContent();
 const {previewKey,get:storedContent}=useAwardSiteContent();
 useEffect(()=>{
   if(!previewKey)return;const frame=requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const entry=homepageEntryMap.get(previewKey);const target=document.querySelector<HTMLElement>(`[data-cms-key="${previewKey}"]`)||document.getElementById(entry?.anchor||'');if(!target)return;
    const detail=target.closest('details')||(entry?.kind==='reading'?target.querySelector('details'):null);if(detail)detail.open=true;
    const panel=target.closest<HTMLElement>('.b1-panel');const track=target.closest<HTMLElement>('.b1-track');if(panel&&track)track.scrollLeft=panel.offsetLeft-track.offsetLeft;
    window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top-95,behavior:'instant'});
   }));return()=>cancelAnimationFrame(frame);
 },[previewKey]);
 useEffect(()=>{if(!previewKey)return;const stop=(event:MouseEvent)=>{if((event.target as Element).closest?.('a')){event.preventDefault();event.stopPropagation();}};document.addEventListener('click',stop,true);const robots=document.createElement('meta');robots.name='robots';robots.content='noindex,nofollow';document.head.append(robots);return()=>{document.removeEventListener('click',stop,true);robots.remove();};},[previewKey]);
 const {mode}=useNominationMode();
 const [activeSection,setActiveSection]=useState('');
 useEffect(()=>{document.title='Institute of Beautiful Success · A different measure of success';},[]);
 const layoutSignature=homeSections.map(([,key])=>`${key}:${get(key).is_active}:${get(key).display_order}`).join('|');
 useEffect(()=>{const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)setActiveSection(entry.target.id);});},{rootMargin:'-20% 0px -65% 0px'});document.querySelectorAll('.b1-section,.b1-ocean').forEach(el=>observer.observe(el));return()=>observer.disconnect();},[layoutSignature]);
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
 const sections=[...homeSections].filter(([,key])=>get(key).is_active).sort((a,b)=>homeSectionOrder(a[1],storedContent)-homeSectionOrder(b[1],storedContent));
 const institute=['introduction','approach','team','invitation'].filter(id=>get(`light_home_institute_${id}`).is_active);
 const renderSection=(id:string)=>{
  switch(id){
   case 'institute':return <><div className="e-manifesto" data-cms-key="light_home_manifesto"><HomeMarkdown text={get('light_home_manifesto').body}/><HomeAction id="festival_discover"/></div><div className="e-institute-index">
    {institute.map((id,i)=>{const row=get(`light_home_institute_${id}`);return <article className="e-institute-item" key={id} data-cms-key={row.content_key}><span className="e-index-number">0{i+1}<span>{row.label}</span></span><div><HomepageImage slot={`institute_${id}`}/><h3>{row.headline}</h3><p className="b1-panel-lead">{row.subheadline}</p><More><HomeMarkdown text={row.body}/>{id==='invitation'&&<div data-cms-key="light_home_institute_chapters"><HomeMarkdown text={get('light_home_institute_chapters').body}/></div>}<div className="b1-actions">{id==='invitation'?<>{mode==='award'?<HomeAction id="institute_submission"/>:<HomeAction id="institute_acknowledgements"/>}<HomeAction id="institute_chapters"/></>:<HomeAction id={id==='approach'?'institute_principles':id==='team'?'institute_team':'institute_practice'}/>}</div></More></div></article>;})}
   </div></>;
   case 'festival':return <ExperienceFestival/>;
   case 'milestones':return <ExperienceMilestones/>;
   case 'invitation':return <HomeAction id="closing" className="e-closing-link"/>;
   case 'acknowledgements':
   case 'chapters':
   case 'voices':return null;
   case 'principles':return null;
   case 'rays':return null;
   case 'youros':return <><HomepageImage slot="youros"/><HomeAction id="youros" className="b1-big-link"/></>;
   case 'partners':return <HomepagePartners/>;
   default:return null;
  }
 };
 return <div className="b1-site experience-home" data-cms-preview={previewKey?'true':undefined}><a className="b1-skip" href="#institute">Skip to the Institute</a>
  <header className="b1-header"><Link to="/" aria-label="IOBS · Back to the ocean"><InstituteLogo tone="positive"/></Link><span data-cms-key="light_home_header">{get('light_home_header').headline}</span><HomepageAccount/></header>
  <nav className="b1-navigation" aria-label="Explore the Institute">{['institute','principles','chapters','voices','youros'].map(id=><a key={id} data-cms-key={`light_home_nav_${id}`} href={`#${id}`} aria-current={activeSection===id?'location':undefined}>{get(`light_home_nav_${id}`).headline}</a>)}<Link data-cms-key="light_home_nav_acknowledgement" to="/acknowledgement">{get('light_home_nav_acknowledgement').headline}</Link><Link data-cms-key="light_home_nav_beau" to="/beau">{get('light_home_nav_beau').headline}</Link></nav>
  <main><Ocean/>{sections.map(([id,slot],index)=><section key={id} id={id} className={`b1-section b1-${id}-section`}>
   {!['partners','festival','milestones'].includes(id)&&<HomeHeading slot={slot} number={String(index+1).padStart(2,'0')}/>}{renderSection(id)}
  </section>)}</main>
  <footer id="footer" className="b1-footer"><InstituteLogo tone="positive"/>{get('light_footer').is_active&&<p data-cms-key="light_footer" className="b1-multiline">{get('light_footer').headline}</p>}<div>{['onepage','partners','contact','legal','top'].map(id=><HomeAction key={id} id={id}/>)}</div><small>© {new Date().getFullYear()} {get('light_footer').label}</small></footer>
 </div>;
}
