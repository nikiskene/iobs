import {useEffect} from 'react';
import {useAwardSiteContent} from '../providers/AwardSiteContentProvider';
import InstitutePublicFrame from '../components/institute/InstitutePublicFrame';
import {HomeHeadingView,HomeMarkdown,useHomepageContent} from '../components/homepage/HomepageBlocks';
import CompactPrinciples from '../components/homepage/CompactPrinciples';
import {HomeAction} from '../components/homepage/HomepageBlocks';
export default function LightPrinciplesPage(){
 const get=useHomepageContent();const {previewKey}=useAwardSiteContent();
 useEffect(()=>{if(!previewKey)return;const frame=requestAnimationFrame(()=>document.querySelector(`[data-cms-key="${previewKey}"]`)?.scrollIntoView({block:'start'}));const stop=(event:MouseEvent)=>{if((event.target as Element).closest?.('a')){event.preventDefault();event.stopPropagation();}};document.addEventListener('click',stop,true);const robots=document.createElement('meta');robots.name='robots';robots.content='noindex,nofollow';document.head.append(robots);return()=>{cancelAnimationFrame(frame);document.removeEventListener('click',stop,true);robots.remove();};},[previewKey]);
 return <InstitutePublicFrame><main className="b1-site principles-reference">
  <CompactPrinciples/>
  <details className="principles-context"><summary>Demanding questions. Real consequences.</summary><div><p>The principles apply to commercial ambition, competition and difficult decisions. They ask what your success makes possible, who benefits and what changes because you exist. Good intentions, donations or growth alone do not answer them.</p><p>Under ECHO, look beyond the product to changes in other people's behaviour, choices and expectations. Under LEGACY, ask what continues beyond you—and what would actually be missing if you stopped.</p><p>Our territory is how we act: how we build, treat people and use technology. The five principles give that territory substance, without relying on a last line of defence about what AI cannot yet do.</p></div></details>
  <section id="rays"><HomeHeadingView row={get('light_scale')}/><div className="principles-reference-rays">{Array.from({length:7},(_,i)=>get(`light_home_ray_${i+1}`)).filter(row=>row.is_active).map(row=><article key={row.content_key} id={`ray-${row.content_key.split('_').pop()}`} data-cms-key={row.content_key}><h2>{row.label}</h2><p>{row.headline}</p><p>{row.subheadline}</p><HomeMarkdown text={row.body}/></article>)}</div></section>
  <HomeAction id="ack_collection" className="b1-big-link"/>
 </main></InstitutePublicFrame>;
}
