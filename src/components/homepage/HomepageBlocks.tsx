import HomepagePartners from './HomepagePartners';
import HomepageFeature,{featureSections,principlesCube} from './HomepageFeature';
import {principles} from '../cinematic/content';
import {homepagePrinciple} from '../../content/homepagePrinciples';
import {Link} from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {ArrowUpRight} from 'lucide-react';
import {useAwardSiteContent,type AwardSiteContent} from '../../providers/AwardSiteContentProvider';
import {homepageEntryMap,homepagePreservedEntryMap,type HomeEntry} from '../../content/homepageSchema';
import {safeWebUrl} from '../../lib/acknowledgements';
import {ChapterManifestoEntryPreview} from '../chapters/ChapterManifesto';
export function useHomepageContent(){const {rows}=useAwardSiteContent();return (key:string)=>rows.find(row=>row.content_key===key)||(homepageEntryMap.get(key)||homepagePreservedEntryMap.get(key))!.row;}
export function HomeTitle({text}:{text:string|null}){const lines=(text||'').split('\n');return <>{lines.map((line,index)=><span key={index}>{index>0&&<br/>}{index===lines.length-1&&index>0?<em>{line}</em>:line}</span>)}</>;}
export function HomeMarkdown({text}:{text:string|null}){return <div className="b1-cms-prose"><ReactMarkdown remarkPlugins={[remarkGfm]}>{text||''}</ReactMarkdown></div>;}
export function HomeHeadingView({row,number,alternate=false}:{row:AwardSiteContent;number?:string;alternate?:boolean}){return <div className={`b1-section-heading${featureSections[row.content_key]?' b1-heading-feature':''}`} data-feature-side={alternate&&['light_principles','light_chapters'].includes(row.content_key)?'left':'right'} data-cms-key={row.content_key}><p className="b1-eyebrow">{number&&`${number} / `}{row.label}</p><div><h2><HomeTitle text={row.headline}/></h2>{row.body&&<p>{row.body}</p>}{row.content_key==='light_stories'&&<div className="acknowledgements-introduction"><p>Success becomes more interesting when we look at what it makes possible for others. These stories invite you to look beyond the headline: at the choices people made, the lives they touched, and what others can build on. You may recognise someone whose contribution deserves to be seen.</p><HomeAction id="feature_acknowledgements" className="acknowledgements-intro-link"/></div>}</div>{featureSections[row.content_key]&&<HomepageFeature kind={featureSections[row.content_key]} showAction={row.content_key!=='light_stories'}/>}</div>;}
export function HomeHeading({slot,number}:{slot:string;number:string}){const get=useHomepageContent();return <HomeHeadingView row={get(slot)} number={number} alternate/>;}
export function safeHomeDestination(value:string|null){return value&&((value.startsWith('/')&&!value.startsWith('//'))||value.startsWith('#'))?value:safeWebUrl(value||'');}
export function HomeAction({id,destination,className}:{id:string;destination?:string;className?:string}){const row=useHomepageContent()(`light_home_action_${id}`);const href=safeHomeDestination(destination||row.subheadline);if(!row.is_active||!href)return null;const content=<>{row.headline}{!id.startsWith('institute_nav_')&&<ArrowUpRight size={15}/>}</>;return href.startsWith('#')||/^https?:/.test(href)?<a data-cms-key={row.content_key} className={className} href={href}>{content}</a>:<Link data-cms-key={row.content_key} className={className} to={href}>{content}</Link>;}
export function HomePrincipleSummary({row,index}:{row:AwardSiteContent;index:number}){const base=principles.find(p=>row.content_key===`light_question_${p.name.toLowerCase()}`)!;const p=homepagePrinciple(base,row);return <><div className="b1-principle-word"><span>0{index+1}</span><h3>{p.name}</h3></div>{p.descriptor&&<p className="b1-principle-descriptor">{p.descriptor}</p>}<p className="b1-principle-question">{p.question}</p>{p.contrast&&<p className="b1-principle-contrast">{p.contrast}</p>}{p.body&&<div className="b1-principle-intro"><HomeMarkdown text={p.body}/></div>}</>;}
export function HomepageEntryPreview({entry,row}:{entry:HomeEntry;row:AwardSiteContent}){
 if(entry.kind==='chapter')return <ChapterManifestoEntryPreview row={row}/>;
 if(row.content_key==='light_home_image_principles'&&row.media_url===null)row={...row,media_url:principlesCube};
 return <div className="b1-site home-cms-preview" aria-label="Live content preview">{!row.is_active&&<p className="home-cms-hidden">Hidden on the homepage. Preview shown for editing.</p>}
 {['light_home_partners','light_home_strategic_partners'].includes(entry.key)?<HomepagePartners headingOverrides={{[row.content_key]:row.headline}}/>:entry.kind==='hero'?<div className="home-cms-hero-preview"><p className="b1-eyebrow">{row.label}</p><h1><HomeTitle text={row.headline}/></h1><p className="home-cms-preview-lead">{row.body}</p><span>{row.subheadline} ↓</span></div>
 :entry.kind==='heading'?<HomeHeadingView row={row} alternate/>
 :entry.kind==='principle'?<article className="b1-reading"><HomePrincipleSummary row={row} index={principles.findIndex(p=>row.content_key===`light_question_${p.name.toLowerCase()}`)}/></article>
 :entry.kind==='reading'?<article className="b1-reading"><p className="b1-eyebrow">{row.label}</p><h3>{row.headline}</h3>{row.subheadline&&<p className="b1-panel-lead">{row.subheadline}</p>}<HomeMarkdown text={row.body}/></article>
 :entry.kind==='milestone'?<article className="b1-reading"><p className="b1-eyebrow">{row.label} · {row.subheadline}</p><h3>{row.headline}</h3><p>{row.body}</p></article>
 :entry.kind==='ray'?<article className="b1-reading"><p className="b1-eyebrow">{row.label}</p><h3>{row.label}</h3><p className="b1-panel-lead">{row.headline}</p><p>{row.subheadline}</p><HomeMarkdown text={row.body}/></article>
 :entry.kind==='image'?<figure>{(row.media_url?.startsWith('blob:')||safeWebUrl(row.media_url||''))?<img src={row.media_url!} alt={row.subheadline||''}/>:<p className="home-cms-empty-image">No image uploaded. This space is hidden on the homepage.</p>}{row.body&&<figcaption>{row.body}</figcaption>}</figure>
 :entry.kind==='action'?<div className="home-cms-action-preview"><span>{row.headline} ↗</span><small>{row.subheadline}</small></div>
 :<div className="b1-reading"><p className="b1-eyebrow">{row.label}</p>{row.headline&&<h3><HomeTitle text={row.headline}/></h3>}{row.subheadline&&<p>{row.subheadline}</p>}<HomeMarkdown text={row.body}/></div>}
 </div>;
}
