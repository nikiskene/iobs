import {useFeaturedHomepageMedia,type FeaturedHomepageKind} from '../../hooks/useFeaturedHomepageMedia';
import '../../pages/scroll/scrollPreview.css';
import {Link} from 'react-router-dom';
import {useAwardSiteContent} from '../../providers/AwardSiteContentProvider';
import {safeWebUrl} from '../../lib/acknowledgements';
import {useNearViewport} from '../../hooks/useNearViewport';
import ResponsivePublicImage from '../ResponsivePublicImage';
import voiceFrame from '../../assets/voices-frame.png';
export type FeatureKind='voices'|'chapters'|'acknowledgements';
export const featureKey=(kind:FeatureKind)=>`homepage_feature_${kind}`;
export const principlesCube='https://bunfdlazirfheomhvjdz.supabase.co/storage/v1/object/public/homepage-images/Principles%20Cube.png';
export const featureSections:Record<string,string>={light_home_voices:'voices',light_chapters:'chapters',light_principles:'principles',light_stories:'acknowledgements',light_scale:'rays'};
export default function HomepageFeature({kind,showAction=true}:{kind:string;showAction?:boolean}){
 const {get,previewKey}=useAwardSiteContent();const near=useNearViewport<HTMLElement>('650px');
 const editorial=kind==='principles'||kind==='rays';
 const image=get(`light_home_image_${kind}`);const action=get(`light_home_action_feature_${kind}`);
 const media=useFeaturedHomepageMedia(kind as FeaturedHomepageKind,!editorial&&near.isNear);
 const principleUrl=kind==='principles'&&image?.media_url===null?principlesCube:image?.media_url;
 const shown=editorial?(image?.is_active&&(safeWebUrl(principleUrl||'')||(previewKey===image?.content_key&&principleUrl?.startsWith('blob:')))?{url:principleUrl!,name:image.subheadline||(kind==='principles'?'Five principles of Beautiful Success':'Seven rays of Beautiful Success')}:null):media;
 const href=action?.subheadline;const safeHref=href?.startsWith('/')&&!href.startsWith('//')?href:safeWebUrl(href||'');
 return <figure ref={near.ref} className={`b1-feature b1-feature-${kind}`} data-cms-key={editorial?`light_home_image_${kind}`:featureKey(kind as FeatureKind)}>{shown&&<>
 <div className="b1-feature-stage"><div className="b1-feature-picture" data-featured-id={'id'in shown?shown.id:undefined}>{shown.url.startsWith('blob:')?<img src={shown.url} alt={shown.name}/>:<ResponsivePublicImage src={shown.url} alt={shown.name} sizes="(max-width:760px) 90vw, (max-width:1200px) 45vw, 650px" loading="lazy"/>}{'frame'in shown&&shown.frame&&<img className="b1-feature-voice-frame" src={voiceFrame} alt=""/>}</div></div>
 {!editorial&&media&&<figcaption className="e-feature-caption"><strong>{media.name}</strong>{kind==='acknowledgements'&&media.summary&&<p>{media.summary}</p>}</figcaption>}{editorial&&image?.body&&<figcaption>{image.body}</figcaption>}</>}{showAction&&action?.is_active&&safeHref&&<Link data-cms-key={action.content_key} to={safeHref}>{action.headline}</Link>}
 </figure>;
}
