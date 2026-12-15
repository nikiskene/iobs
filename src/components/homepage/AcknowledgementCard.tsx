import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import ResponsivePublicImage from '../ResponsivePublicImage';
import {safeWebUrl,acknowledgementPreview,type AcknowledgementNomination} from '../../lib/acknowledgements';
import {principles} from '../cinematic/content';
import {useHomepageContent} from './HomepageBlocks';
import '../../pages/scroll/scrollPreview.css';
type Story=Pick<AcknowledgementNomination,'id'|'company_name'|'image_url'|'description'|'principles'|'preview'>;
export default function AcknowledgementCard({story,previewImage}:{story:Story;previewImage?:string}){
 const copy=useHomepageContent()('light_home_ack_card');
 return <article className="b1-story" data-acknowledgement-id={story.id}>
 {(previewImage||safeWebUrl(story.image_url))&&<div className="b1-story-image">{previewImage?<img src={previewImage} alt={story.company_name}/>:<ResponsivePublicImage key={story.image_url} src={story.image_url} sizes="(max-width:760px) 85vw, 65vw" alt={story.company_name}/>}</div>}
 <div className="b1-story-copy"><p className="b1-eyebrow">{copy.label}</p><h3>{story.company_name}</h3><p>{acknowledgementPreview(story)}</p><details className="b1-story-details"><summary>{copy.headline}</summary>{story.description.split(/\n\s*\n/).filter(Boolean).map((text,index)=><p key={index}>{text}</p>)}{principles.filter(p=>story.principles[p.name.toLowerCase()]?.trim()).map(p=><div key={p.name}><h4>{p.name}</h4><p>{story.principles[p.name.toLowerCase()]}</p></div>)}</details><Link to={`/acknowledgement?nomination=${encodeURIComponent(story.id)}`}>{copy.subheadline}<ArrowUpRight size={15}/></Link></div>
 </article>;
}
