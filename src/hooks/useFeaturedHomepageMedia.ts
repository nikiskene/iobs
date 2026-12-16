import {useEffect,useState} from 'react';
import {useAwardSiteContent} from '../providers/AwardSiteContentProvider';
import {supabase} from '../lib/supabase';
import {listAcknowledgements} from '../lib/listAcknowledgements';
import {safeWebUrl} from '../lib/acknowledgements';
import {useCmsRevision} from './useCmsRevision';
export type FeaturedHomepageKind='voices'|'chapters'|'acknowledgements';
export type FeaturedHomepageMedia={url:string;name:string;id?:string;frame?:boolean;summary?:string};
export function useFeaturedHomepageMedia(kind:FeaturedHomepageKind,enabled=true){
 const {get}=useAwardSiteContent(),revision=useCmsRevision();const selection=get(`homepage_feature_${kind}`);const selected=selection?.is_active?selection.body:null;const [media,setMedia]=useState<FeaturedHomepageMedia|null>(null);
 useEffect(()=>{if(!enabled)return;let active=true;setMedia(null);if(!selected)return;
  async function load(){
   if(kind==='voices'){const {data,error}=await supabase.rpc('list_public_web_voices');if(error)throw error;const row=data?.find((r:{id:string})=>r.id===selected);if(!row)return;const {data:poster,error:posterError}=await supabase.storage.from('voice-videos').createSignedUrl(row.thumbnail_path,3600);if(posterError)throw posterError;if(active&&poster)setMedia({url:poster.signedUrl,name:row.speaker_name,frame:row.show_frame!==false});}
   if(kind==='chapters'){const {data,error}=await supabase.from('chapters').select('id,city,headline,hero_image_url').eq('id',selected).eq('status','active').maybeSingle();if(error)throw error;if(active&&data&&safeWebUrl(data.hero_image_url))setMedia({url:data.hero_image_url,name:data.city,summary:data.headline});}
   if(kind==='acknowledgements'){for(let offset=0;active;offset+=24){const {data,error}=await listAcknowledgements(offset,24);if(error)throw error;const row=data?.find((r:{id:string;image_url:string;company_name:string;preview?:string;description?:string})=>r.id===selected);if(row){if(active&&safeWebUrl(row.image_url))setMedia({url:row.image_url,name:row.company_name,id:row.id,summary:row.preview||row.description?.split(/(?<=[.!?])\s/)[0]});break;}if(!data||data.length<24)break;}}
  }void load().catch(()=>{if(active)setMedia(null);});return()=>{active=false;};
 },[kind,selected,enabled,revision]);return media;
}
