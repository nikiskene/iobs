import {useEffect,useRef,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {HandHeart,Sparkles,Radio,MoveRight,TreeDeciduous,Plus,Minus,X} from 'lucide-react';
import {principles} from '../cinematic/content';
import {HomeMarkdown,HomePrincipleSummary,useHomepageContent} from './HomepageBlocks';
import './compactPrinciples.css';
const summaries=[
 'What do you make possible for others?',
 'What possibilities do you bring into existence?',
 'How does your example change other people’s choices?',
 'What does your achievement set in motion?',
 'What remains valuable beyond you?',
];
const icons=[HandHeart,Sparkles,Radio,MoveRight,TreeDeciduous];
export default function CompactPrinciples({expandable=true}:{expandable?:boolean}){
 const {hash}=useLocation();
 const get=useHomepageContent();
 const [selected,setSelected]=useState<number|null>(null);
 const triggers=useRef<Array<HTMLButtonElement|null>>([]);
 useEffect(()=>{
  const index=principles.findIndex(principle=>`#${principle.name.toLowerCase()}`===hash);
  if(expandable&&index>=0)setSelected(index);
 },[hash,expandable]);
 const active=expandable&&selected!==null&&get(`light_question_${principles[selected].name.toLowerCase()}`).is_active?selected:null;
 const id=active===null?'':principles[active].name.toLowerCase();
 const close=()=>{setSelected(null);if(active!==null)triggers.current[active]?.focus();};
 return <div className="compact-principles">
  <header className="compact-principles-heading"><p className="b1-eyebrow">Five principles</p><h2>What changes because you exist?</h2><p>Five ways to consider what your success makes possible.</p></header>
  <div className="compact-principles-row">{principles.map((principle,index)=>{
   const key=principle.name.toLowerCase(),row=get(`light_question_${key}`),Icon=icons[index],open=active===index;
   return row.is_active?<article className={open?'is-open':''} key={key} id={key}>
    <span className="compact-principle-number">0{index+1}</span>
    <Icon className="compact-principle-icon" size={22} strokeWidth={1.5} aria-hidden="true"/>
    <h3 id={`principle-heading-${key}`}>{principle.name}</h3><p>{summaries[index]}</p>
    {expandable?<button ref={element=>{triggers.current[index]=element;}} type="button" aria-expanded={open} aria-controls="expanded-principle" aria-label={`${open?'Collapse':'Expand'} ${principle.name.toLowerCase()}`} onClick={()=>setSelected(open?null:index)}>{open?'Collapse':'Expand'}{open?<Minus size={16} aria-hidden="true"/>:<Plus size={16} aria-hidden="true"/>}</button>:<Link className="compact-principle-link" to={`/principles#${key}`} aria-label={`Explore ${principle.name.toLowerCase()}`}>Explore<MoveRight size={15} aria-hidden="true"/></Link>}
   </article>:null;
  })}</div>
  {expandable&&<section id="expanded-principle" className="expanded-principle" hidden={active===null} aria-labelledby={active===null?undefined:`principle-heading-${id}`} onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();close();}}}>
   {active!==null&&<><header><span>0{active+1} / {principles[active].name}</span><button type="button" onClick={close} aria-label="Close expanded principle">Close<X size={15} aria-hidden="true"/></button></header>
    <div className="expanded-principle-grid" key={id}><div className="expanded-principle-summary" data-cms-key={`light_question_${id}`}><HomePrincipleSummary row={get(`light_question_${id}`)} index={active}/></div>
     {get(`light_home_reading_${id}`).is_active&&<div className="expanded-principle-reading" data-cms-key={`light_home_reading_${id}`}><h3>{get(`light_home_reading_${id}`).headline}</h3><HomeMarkdown text={get(`light_home_reading_${id}`).body}/></div>}
    </div></>}
  </section>}
 </div>;
}
