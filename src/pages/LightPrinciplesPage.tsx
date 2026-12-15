import {useEffect} from 'react';
import {useAwardSiteContent} from '../providers/AwardSiteContentProvider';
import InstitutePublicFrame from '../components/institute/InstitutePublicFrame';
import {HomeHeadingView,HomeMarkdown,HomePrincipleSummary,useHomepageContent} from '../components/homepage/HomepageBlocks';
import {principles} from '../components/cinematic/content';
import {HomeAction} from '../components/homepage/HomepageBlocks';
export default function LightPrinciplesPage(){
 const get=useHomepageContent();const {previewKey}=useAwardSiteContent();
 useEffect(()=>{if(!previewKey)return;const frame=requestAnimationFrame(()=>document.querySelector(`[data-cms-key="${previewKey}"]`)?.scrollIntoView({block:'start'}));const stop=(event:MouseEvent)=>{if((event.target as Element).closest?.('a')){event.preventDefault();event.stopPropagation();}};document.addEventListener('click',stop,true);const robots=document.createElement('meta');robots.name='robots';robots.content='noindex,nofollow';document.head.append(robots);return()=>{cancelAnimationFrame(frame);document.removeEventListener('click',stop,true);robots.remove();};},[previewKey]);
 return <InstitutePublicFrame><main className="b1-site principles-reference">
  <HomeHeadingView row={get('light_principles')}/>
  {principles.map((principle,index)=>{const id=principle.name.toLowerCase(),row=get(`light_question_${id}`),reading=get(`light_home_reading_${id}`);return row.is_active?<section id={id} key={id} className="b1-reading" data-cms-key={row.content_key}><HomePrincipleSummary row={row} index={index}/>{reading.is_active&&<div data-cms-key={reading.content_key}><h3>{reading.headline}</h3><HomeMarkdown text={reading.body}/></div>}</section>:null;})}
  <section id="rays"><HomeHeadingView row={get('light_scale')}/><div className="principles-reference-rays">{Array.from({length:7},(_,i)=>get(`light_home_ray_${i+1}`)).filter(row=>row.is_active).map(row=><article key={row.content_key} id={`ray-${row.content_key.split('_').pop()}`} data-cms-key={row.content_key}><h2>{row.label}</h2><p>{row.headline}</p><p>{row.subheadline}</p><HomeMarkdown text={row.body}/></article>)}</div></section>
  <HomeAction id="ack_collection" className="b1-big-link"/>
 </main></InstitutePublicFrame>;
}
