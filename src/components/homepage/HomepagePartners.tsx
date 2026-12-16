import {useEffect,useState} from 'react';
import {supabase} from '../../lib/supabase';
import {safeWebUrl} from '../../lib/acknowledgements';
import {useNearViewport} from '../../hooks/useNearViewport';
import {useCmsRevision} from '../../hooks/useCmsRevision';
import {foundingPartnerDetails,strategicPartners,type HomepagePartner} from '../../content/homepagePartners';
import {useAwardSiteContent} from '../../providers/AwardSiteContentProvider';
import './homepagePartners.css';

type LogoRow={id:string;headline:string|null;subheadline:string|null;media_url:string};
export default function HomepagePartners({headingOverrides={}}:{headingOverrides?:Record<string,string|null>}={}){
 const near=useNearViewport<HTMLDivElement>('250px'),revision=useCmsRevision();const {get}=useAwardSiteContent();const [founders,setFounders]=useState<HomepagePartner[]>([]);
 useEffect(()=>{if(!near.isNear)return;let active=true;
  void Promise.resolve(supabase.from('homepage_sections').select('id,headline,subheadline,media_url')
   .like('section_key','partner_logo_%').eq('is_active',true).eq('subheadline','founding').not('media_url','is',null).order('display_order'))
   .then(({data,error})=>{if(!active||error)return;setFounders(((data||[]) as LogoRow[]).filter(row=>row.subheadline==='founding'&&safeWebUrl(row.media_url)).map(row=>{const known=foundingPartnerDetails[row.id];return {id:row.id,name:row.headline||known?.name||'Founding partner',image:row.media_url,size:known?.size};}));})
   .catch(()=>{if(active)setFounders([]);});return()=>{active=false;};
 },[near.isNear,revision]);
 const groups=[{id:'founding',key:'light_home_partners',fallback:'Our Founding Partners',partners:founders},{id:'strategic',key:'light_home_strategic_partners',fallback:'Our Strategic Partners',partners:strategicPartners}];
 return <div ref={near.ref} className="b1-homepage-partners">{groups.map(group=><section className="b1-partner-column" key={group.id} aria-labelledby={`partners-${group.id}-heading`}>
  <h2 id={`partners-${group.id}-heading`} data-cms-key={group.key}>{(headingOverrides[group.key]??get(group.key)?.headline??group.fallback).replace(/\.$/,'')}</h2>
  <div className="b1-partner-logos">{group.partners.map(partner=><span key={partner.id} className={`b1-partner-logo ${partner.size||''}`}><img src={partner.image} alt={partner.name} loading="lazy" decoding="async"/></span>)}</div>
 </section>)}</div>;
}
