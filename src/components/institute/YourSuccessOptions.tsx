import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {AudioLines,ChevronDown,ChevronUp,Fingerprint,Route} from 'lucide-react';
const options=[
 {id:'identity',label:'01 · YOUR IDENTITY',title:'What could you be known for?',lines:['Discover what you could offer.','Define what sets you apart.','Shape what you are known for.'],href:'/youros',action:'Engineer your Identity',Icon:Fingerprint},
 {id:'voices',label:'02 · YOUR PERSPECTIVE',title:'What does success mean to you?',lines:['Discover different perspectives.','Hear what success makes possible.','Add your own voice to the story.'],href:'/voices',action:'The Voices of Beautiful Success',Icon:AudioLines},
 {id:'journey',label:'03 · YOUR JOURNEY',title:'What will you make possible?',lines:['Put your ambition to the test.','Work through the five principles.','Choose what you will do next.'],href:'/your/guide',action:'Enter your journey',Icon:Route},
];
export default function YourSuccessOptions(){
 const {pathname}=useLocation();const [expanded,setExpanded]=useState(pathname==='/your');
 useEffect(()=>setExpanded(pathname==='/your'),[pathname]);
 return <section className={`your-options ${expanded?'is-expanded':'is-compact'}`} aria-label="Your Beautiful Success options">
  <div className="your-options-bar"><nav aria-label="Your options">{options.map(({id,href,action,Icon})=><Link key={id} to={href} onClick={()=>setExpanded(false)} aria-current={pathname===href?'page':undefined}><Icon size={20} aria-hidden="true"/><span className="your-option-long">{action}</span><span className="your-option-short">{id==='identity'?'Identity':id==='voices'?'Voices':'Journey'}</span></Link>)}</nav><button type="button" className="your-options-toggle" aria-expanded={expanded} aria-controls="your-options-cards" onClick={()=>setExpanded(v=>!v)}>{expanded?<ChevronUp size={19}/>:<ChevronDown size={19}/>}<span className="sr-only">{expanded?'Minimize options':'Expand options'}</span></button></div>
  <div id="your-options-cards" className="your-success-options" hidden={!expanded}>{options.map(({id,label,title,lines,href,action,Icon})=><article key={id}><span className="your-option-label">{label}</span><div className={`your-option-picture picture-${id}`}><Icon size={64} strokeWidth={1} aria-hidden="true"/></div><h2>{title}</h2><p>{lines.map(line=><span key={line}>{line}</span>)}</p><Link to={href} onClick={()=>setExpanded(false)}>{action}<span aria-hidden="true"> ↗</span></Link></article>)}</div>
 </section>;
}
