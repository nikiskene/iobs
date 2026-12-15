import {useEffect,useState} from 'react';
import {useAwardSiteContent} from '../../providers/AwardSiteContentProvider';
import {supabase} from '../../lib/supabase';
import {notifyCmsUpdate} from '../../lib/cmsUpdates';
import {featureKey,type FeatureKind} from './HomepageFeature';
export default function HomepageFeatureCheckbox({kind,id,eligible}:{kind:FeatureKind;id:string;eligible:boolean}){
 const {get}=useAwardSiteContent();const row=get(featureKey(kind));const savedChecked=!!row?.is_active&&row.body===id;const [pending,setPending]=useState<boolean|null>(null);const checked=pending??savedChecked;useEffect(()=>{if(pending!==null&&savedChecked===pending)setPending(null);},[savedChecked,pending]);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 async function change(value:boolean){setPending(value);setBusy(true);setError('');setNotice('');try{
  const payload={content_key:featureKey(kind),locale:'en',section:'homepage_features',label:`Featured ${kind}`,headline:null,subheadline:null,body:value?id:null,media_url:null,media_path:null,display_order:6000,is_active:value,updated_at:new Date().toISOString()};
  const {data,error}=await supabase.from('award_site_content').upsert(payload,{onConflict:'content_key,locale'}).select('body,is_active').single();if(error)throw error;if(data?.body!==payload.body||data?.is_active!==value)throw new Error('The featured selection was not saved.');notifyCmsUpdate();setNotice(value?'Saved. This replaces the previous homepage selection.':'Saved. No item is featured.');
 }catch(e){setPending(null);setError((e as Error).message);}finally{setBusy(false);}}
 return <div className="homepage-feature-control"><label><input type="checkbox" checked={checked} disabled={busy||(!eligible&&!checked)} onChange={e=>void change(e.target.checked)}/> Feature on homepage</label><small>One {kind==='voices'?'voice':kind==='chapters'?'chapter':'acknowledgement'} at a time. {eligible?'Saves immediately.':'Publish this item and add its image first.'}</small>{busy&&<p role="status">Saving selection…</p>}{notice&&<p role="status">{notice}</p>}{error&&<p role="alert">{error}</p>}</div>;
}
