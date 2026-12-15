import '../../pages/scroll/scrollPreview.css';
import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {useAwardSiteContent} from '../../providers/AwardSiteContentProvider';
import {supabase} from '../../lib/supabase';
import {listAcknowledgements} from '../../lib/listAcknowledgements';
import {safeWebUrl} from '../../lib/acknowledgements';
import {useCmsRevision} from '../../hooks/useCmsRevision';
import {useNearViewport} from '../../hooks/useNearViewport';
import ResponsivePublicImage from '../ResponsivePublicImage';
import voiceFrame from '../../assets/voices-frame.png';
export type FeatureKind='voices'|'chapters'|'acknowledgements';
export const featureKey=(kind:FeatureKind)=>`homepage_feature_${kind}`;
export const principlesCube='https://bunfdlazirfheomhvjdz.supabase.co/storage/v1/object/public/homepage-images/Principles%20Cube.png';
export const featureSections:Record<string,string>={light_home_voices:'voices',light_chapters:'chapters',light_principles:'principles',light_stories:'acknowledgements',light_scale:'rays'};
export default function HomepageFeature({kind}:{kind:string}){
 const {get,previewKey}=useAwardSiteContent();const revision=useCmsRevision();const near=useNearViewport<HTMLElement>('650px');
 const selection=get(featureKey(kind as FeatureKind));const selected=selection?.is_active?selection.body:null;
 const editorial=kind==='principles'||kind==='rays';
 const image=get(`light_home_image_${kind}`);const action=get(`light_home_action_feature_${kind}`);
 const [media,setMedia]=useState<{url:string;name:string;id?:string;frame?:boolean}|null>(null);
 useEffect(()=>{if(editorial||!near.isNear)return;let active=true;setMedia(null);if(!selected)return;
  async function load(){
   if(kind==='voices'){const {data,error}=await supabase.rpc('list_public_web_voices');if(error)throw error;const row=data?.find((r:{id:string})=>r.id===selected);if(!row)return;const {data:poster,error:posterError}=await supabase.storage.from('voice-videos').createSignedUrl(row.thumbnail_path,3600);if(posterError)throw posterError;if(active&&poster)setMedia({url:poster.signedUrl,name:row.speaker_name,frame:row.show_frame!==false});}
   if(kind==='chapters'){const {data,error}=await supabase.from('chapters').select('id,city,hero_image_url').eq('id',selected).eq('status','active').maybeSingle();if(error)throw error;if(active&&data&&safeWebUrl(data.hero_image_url))setMedia({url:data.hero_image_url,name:data.city});}
   if(kind==='acknowledgements'){for(let offset=0;active;offset+=24){const {data,error}=await listAcknowledgements(offset,24);if(error)throw error;const row=data?.find((r:{id:string;image_url:string;company_name:string})=>r.id===selected);if(row){if(active&&safeWebUrl(row.image_url))setMedia({url:row.image_url,name:row.company_name,id:row.id});break;}if(!data||data.length<24)break;}}
  }void load().catch(()=>{if(active)setMedia(null);});return()=>{active=false;};
 },[kind,selected,near.isNear,revision,editorial]);
 const principleUrl=kind==='principles'&&image?.media_url===null?principlesCube:image?.media_url;
 const shown=editorial?(image?.is_active&&(safeWebUrl(principleUrl||'')||(previewKey===image?.content_key&&principleUrl?.startsWith('blob:')))?{url:principleUrl!,name:image.subheadline||(kind==='principles'?'Five principles of Beautiful Success':'Seven rays of Beautiful Success')}:null):media;
 const href=action?.subheadline;const safeHref=href?.startsWith('/')&&!href.startsWith('//')?href:safeWebUrl(href||'');
 return <figure ref={near.ref} className={`b1-feature b1-feature-${kind}`} data-cms-key={editorial?`light_home_image_${kind}`:featureKey(kind as FeatureKind)}>{shown&&<>
 <div className="b1-feature-stage"><div className="b1-feature-picture" data-featured-id={'id'in shown?shown.id:undefined}>{shown.url.startsWith('blob:')?<img src={shown.url} alt={shown.name}/>:<ResponsivePublicImage src={shown.url} alt={shown.name} sizes="(max-width:760px) 80vw, 400px" loading="lazy"/>}{'frame'in shown&&shown.frame&&<img className="b1-feature-voice-frame" src={voiceFrame} alt=""/>}</div></div>
 {editorial&&image?.body&&<figcaption>{image.body}</figcaption>}</>}{action?.is_active&&safeHref&&<Link data-cms-key={action.content_key} to={safeHref}>{action.headline}</Link>}
 </figure>;
}
