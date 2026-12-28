import {useEffect,useRef,useState} from 'react';
import {X} from 'lucide-react';
import {HomeAction,HomeMarkdown,useHomepageContent} from './HomepageBlocks';
import HomepageImage from '../../pages/scroll/HomepageImage';
import {useNominationMode} from '../../providers/NominationModeProvider';
import {supabase} from '../../lib/supabase';
import {safeWebUrl} from '../../lib/team';
const entries=[['introduction','ABOUT'],['approach','WHATS DIFFERENT'],['team','TEAM'],['invitation','AN INVITATION']] as const;
type Person={id:string;full_name:string;photo_url:string};
function TeamPortraits(){
 const [people,setPeople]=useState<Person[]>([]);
 useEffect(()=>{
  let active=true;
  void supabase.from('team_people').select('id,full_name,photo_url').eq('status','published').in('category',['founders','team']).order('sort_order').order('full_name').limit(6).then(({data})=>{if(active)setPeople(data||[]);});
  return()=>{active=false;};
 },[]);
 if(!people.length)return null;
 return <span className="institute-team-portraits" aria-label="Some of the people behind the Institute">{people.map(person=><span className="institute-team-avatar" key={person.id} title={person.full_name}>{safeWebUrl(person.photo_url)?<img src={person.photo_url} alt={person.full_name} loading="lazy"/>:<span role="img" aria-label={person.full_name}>{person.full_name.split(/\s+/).map(part=>part.charAt(0)).slice(0,2).join('')}</span>}</span>)}</span>;
}
export default function InstituteOverview(){
 const get=useHomepageContent();const {mode}=useNominationMode();
 const [selected,setSelected]=useState<string|null>(null);
 const triggers=useRef<Record<string,HTMLButtonElement|null>>({});
 const visible=entries.filter(([id])=>get(`light_home_institute_${id}`).is_active);
 const active=visible.find(([id])=>id===selected);
 const close=()=>{setSelected(null);if(selected)triggers.current[selected]?.focus();};
 return <div className="institute-overview">
  <div className="e-institute-index">{visible.map(([id,label],index)=>{
   const row=get(`light_home_institute_${id}`),open=active?.[0]===id;
   return <article className={`e-institute-item${open?' is-open':''}`} key={id} data-cms-key={row.content_key}><span className="e-index-number">0{index+1}</span><div><h3 id={`institute-heading-${id}`}>{label}</h3><p className="b1-panel-lead">{row.subheadline}</p><button className="institute-expand" type="button" ref={element=>{triggers.current[id]=element;}} aria-label={`${open?'Collapse':'Expand'} ${label.toLowerCase()}`} aria-expanded={open} aria-controls="institute-expanded-panel" onClick={()=>setSelected(open?null:id)}><span aria-hidden="true">→</span></button></div></article>;
  })}</div>
  <section id="institute-expanded-panel" className="institute-expanded-panel" hidden={!active} aria-labelledby={active?`institute-heading-${active[0]}`:undefined} onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();close();}}}>
   {active&&<><header><span>{active[1]}</span><button type="button" onClick={close} aria-label="Close expanded Institute section">Close<X size={15} aria-hidden="true"/></button></header><div className="institute-expanded-copy" key={active[0]}>
    {active[0]==='team'&&<TeamPortraits/>}<HomepageImage slot={`institute_${active[0]}`}/><HomeMarkdown text={get(`light_home_institute_${active[0]}`).body}/>
    {active[0]==='invitation'&&<div data-cms-key="light_home_institute_chapters"><HomeMarkdown text={get('light_home_institute_chapters').body}/></div>}
    <div className="b1-actions">{active[0]==='invitation'?<>{mode==='award'?<HomeAction id="institute_submission"/>:<HomeAction id="institute_acknowledgements"/>}<HomeAction id="institute_chapters"/></>:<HomeAction id={active[0]==='approach'?'institute_principles':active[0]==='team'?'institute_team':'institute_practice'}/>}</div>
   </div></>}
  </section>
 </div>;
}
