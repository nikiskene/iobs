import {useEffect,useRef,useState} from 'react';
import {X} from 'lucide-react';
import {HomeAction,HomeMarkdown,useHomepageContent} from './HomepageBlocks';
import HomepageImage from '../../pages/scroll/HomepageImage';
import {useNominationMode} from '../../providers/NominationModeProvider';
import {supabase} from '../../lib/supabase';
import {safeWebUrl} from '../../lib/team';
const entries=[['introduction','ABOUT'],['approach','WHATS DIFFERENT'],['team','TEAM'],['invitation','AN INVITATION']] as const;
type Person={id:string;full_name:string;photo_url:string;location?:string|null};
function TeamPortraits(){
 const [people,setPeople]=useState<Person[]>([]);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState(false);
 useEffect(()=>{
  let active=true;
  async function load(){
   try{
    const [members,heads,chapters]=await Promise.all([
     supabase.from('team_people').select('id,full_name,photo_url,location,category').eq('status','published').in('category',['founders','team','chapters','advisory_board']).order('sort_order').order('full_name'),
     supabase.rpc('public_chapter_heads'),
     supabase.from('chapters').select('id,city,country').eq('status','active'),
    ]);
    if(!active)return;
    const combined:Person[]=[...(members.data||[])];
    for(const head of heads.data||[]){
     const chapter=chapters.data?.find(chapter=>chapter.id===head.chapter_id);
     const location=chapter?[chapter.city,chapter.country].filter(Boolean).join(', '):'';
     const existing=combined.find(person=>person.id===head.member_id);
     if(existing){if(!existing.location)existing.location=location;}
     else combined.push({id:head.member_id,full_name:head.full_name,photo_url:head.photo_url,location});
    }
    setPeople(combined);setError(Boolean(members.error||heads.error)&&!combined.length);
   }catch{if(active)setError(true);}finally{if(active)setLoading(false);}
  }
  void load();return()=>{active=false;};
 },[]);
 if(loading)return <p role="status">Loading the people behind the Institute…</p>;
 if(error)return <p role="status">The team could not be loaded. Please visit the full team page.</p>;
 if(!people.length)return null;
 return <div className="institute-team-grid" aria-label="The people behind the Institute">{people.map(person=><article className="institute-team-person" key={person.id}>
  <div className="institute-team-headshot">{safeWebUrl(person.photo_url||'')?<img src={person.photo_url} alt={person.full_name} loading="lazy"/>:<span role="img" aria-label={person.full_name}>{person.full_name.split(/\s+/).map(part=>part.charAt(0)).slice(0,2).join('')}</span>}</div>
  <h4>{person.full_name}</h4>{person.location&&<p>{person.location}</p>}
 </article>)}</div>;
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
