import { useEffect,useRef,useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, Printer } from 'lucide-react';
import './onePage.css';
import {useFeaturedHomepageMedia,type FeaturedHomepageKind} from '../../hooks/useFeaturedHomepageMedia';
import ResponsivePublicImage from '../../components/ResponsivePublicImage';
import voiceFrame from '../../assets/voices-frame.png';
import InstituteLogo from '../../components/InstituteLogo';

const principles = [
  ['Offer', 'What’s in it for me?', 'What can I offer?'],
  ['Create', 'What do I need to protect?', 'What can I create that doesn’t need protection?'],
  ['Echo', 'Who do I know?', 'What impact do I have?'],
  ['Momentum', 'What do I have?', 'What can my assets set in motion?'],
  ['Legacy', 'What have I achieved?', 'What outlasts me?'],
];
const rays = [
  ['Me', ''], ['My community', ''], ['My team', ''], ['My company', ''],
  ['My country', 'Administrations'], ['My world', 'Institutions'], ['Out of this world', 'Space'],
];
const chapters = [
  ['Acknowledge', 'Identify and recognise Beautiful Successes.', '/acknowledgement'],
  ['Award', 'Inspire people to submit their Beautiful Successes.', '/award'],
  ['Transform', 'Help successes become Beautiful Successes through consulting.', '/contact'],
  ['Amplify', 'Be loud about Beautiful Success as the new territory of humanity.', '/chapters'],
];
const introduction='What we celebrate shapes the world we build. The Institute of Beautiful Success exists to expand what we call success: achievement that creates prosperity while helping people, communities and the living world thrive. Our ambition is simple: the more successful something becomes, the better it should be for humans and non-humans alike. We want to make that ambition visible, actionable and measurable—by acknowledging examples, celebrating them through an award and festival, opening chapters around the world, and developing a shared measure of their contribution. Explore the principles behind Beautiful Success, the people who can achieve it, and how you can help shape this new territory for humanity.';
const timeline=[{year:'2027',title:'Introduce Beautiful Success',items:['Acknowledge the first 10 Beautiful Successes.','Open the call for entries for the September award.','Bring people together at the Beautiful Success Festival in Dubai: three days of exposition, show and award gala.','Open chapters worldwide to discover contributions and grow the movement locally.']},{year:'2028',title:'Make progress measurable',text:'Introduce the Beautiful Success Score, developed in partnership with the Global Footprint Network. The proposed measure tracks an organization’s ecological overshoot, expressed in minutes, and its change from one year to the next—making progress toward Beautiful Success visible.'}];
function FeaturedProof({kind,label,href}:{kind:FeaturedHomepageKind;label:string;href:string}){
 const media=useFeaturedHomepageMedia(kind);if(!media)return null;
 return <Link className={`op-proof op-proof-${kind}`} to={href} data-featured-id={media.id}><div className="op-proof-stage"><div className="op-proof-image"><ResponsivePublicImage src={media.url} alt={media.name} sizes="(max-width:760px) 30vw, 350px"/>{media.frame&&<img className="op-proof-frame" src={voiceFrame} alt=""/>}</div></div><span className="op-proof-caption"><span>{label}</span><strong>{media.name}</strong><ArrowUpRight size={12}/></span></Link>;
}
function TimelineContent({index}:{index:number}){const item=timeline[index];return <>{item.items?<ul>{item.items.map(text=><li key={text}>{text}</li>)}</ul>:<p>{item.text}</p>}</>;}
export default function OnePage() {
  const [reading,setReading]=useState<number|null>(null);const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{if(reading!==null)dialog.current?.showModal();else dialog.current?.close();},[reading]);
  useEffect(() => {
    const title = document.title;
    document.title = 'Beautiful Success, in one page · IOBS';
    return () => { document.title = title; };
  }, []);
  const email = `mailto:?subject=${encodeURIComponent('Beautiful Success · IOBS in one page')}&body=${encodeURIComponent('The more successful it becomes, the better it is for humans and non-humans.\n\nDiscover the Institute of Beautiful Success and its Chapters:\nhttps://iobs.cc/1p')}`;
  return <main className="onepage">
    <header className="op-header">
      <Link to="/" className="op-brand" aria-label="Institute of Beautiful Success home"><InstituteLogo tone="positive"/></Link>
      <span className="op-edition">A different measure of success <span> / 01</span></span>
      <nav aria-label="Share this page"><button onClick={() => window.print()} title="Print or save as PDF"><Printer size={15} /><span>Print / PDF</span></button><a href={email} title="Email this page"><Mail size={15} /><span>Email</span></a></nav>
    </header>

    <section className="op-opening" aria-labelledby="op-title">
      <div className="op-opening-copy"><p className="op-label">A new territory for humanity</p><h1 id="op-title">Beautiful <em>Success.</em></h1><p className="op-definition">The more successful it becomes,<br className="op-desktop-break"/> the better it is for humans and non-humans.</p></div>
      <div className="op-story"><p className="op-label">Why we exist</p><p className="op-story-full">{introduction}</p><p className="op-story-short">{introduction.split(' Our ambition')[0]}</p><p className="op-story-tiny">What we celebrate shapes the world we build.</p><button className="op-read" onClick={()=>setReading(-1)}>Read the introduction <ArrowUpRight size={12}/></button></div>
    </section>
    <section className="op-proofs" aria-label="Beautiful Success in the world"><FeaturedProof kind="acknowledgements" label="A Beautiful Success" href="/acknowledgement"/><FeaturedProof kind="chapters" label="A local chapter" href="/chapters"/><FeaturedProof kind="voices" label="A different perspective" href="/voices"/></section>

    <div className="op-body">
      <section className="op-shift" aria-labelledby="op-shift-title"><p className="op-label">01 / The thinking</p><h2 id="op-shift-title">The shift.</h2><p className="op-theory">Human needs as a foundation for humanity’s needs.<span className="op-detail"> Our five principles begin with Maslow’s human needs.</span></p><p className="op-shift-line">From linear desires to exponential thinking.</p>
        <ol className="op-principles">{principles.map(([name, from, to], i) => <li key={name}><span className="op-number">0{i + 1}</span><div><Link to="/principles" className="op-principle-name">{name}<ArrowUpRight size={12} /></Link><p><span className="op-from">{from}</span><span className="op-to"><span aria-label="to">→</span> {to}</span></p></div></li>)}</ol>
        <p className="op-create-note op-detail">What skills could we unlock if our energy weren’t spent on locking things away?</p>
      </section>

      <section className="op-reach" aria-labelledby="op-reach-title"><p className="op-label">02 / The reach</p><h2 id="op-reach-title">Seven rays.</h2><p className="op-reach-intro">Who can achieve<br className="op-desktop-break" /> Beautiful Success?</p><ol className="op-rays">{rays.map(([name, note], i) => <li key={name}><span className="op-ray-number">{i + 1}</span><span>{name}{note && <small>{note}</small>}</span></li>)}</ol><p className="op-detail op-reach-note">Impact needs leverage.<br />Responsibility doesn’t stop there.</p></section>

      <section className="op-chapters" aria-labelledby="op-chapters-title"><p className="op-label">03 / The Chapters</p><h2 id="op-chapters-title"><span className="op-seed">Don’t grow a seed.<br /></span><em>Plant an acre.</em></h2><p className="op-chapter-intro">Beautiful Success can grow and take shape from every corner of the world.<span className="op-detail"> This is not a Eurocentric vision of a new world. This is humanity redefining its territory.</span></p><div className="op-chapter-actions">{chapters.map(([name, copy, href]) => <Link key={name} to={href}><span><strong>{name}</strong><span className="op-action-copy">{copy}</span></span><ArrowUpRight size={15} /></Link>)}</div><p className="op-snowflake op-detail">“No snowflake in an avalanche ever feels responsible.”</p></section>
    </div>
    <section className="op-timeline" aria-label="What we want to achieve">{timeline.map((item,index)=><article key={item.year}><div className="op-timeline-heading"><span>{item.year}</span><h2>{item.title}</h2><button className="op-read" aria-label={`Read the ${item.year} plan`} onClick={()=>setReading(index)}>Read more <ArrowUpRight size={12}/></button></div><div className="op-timeline-copy"><TimelineContent index={index}/></div></article>)}</section>
    <dialog ref={dialog} className="op-dialog" aria-labelledby="op-reading-title" onCancel={()=>setReading(null)} onClose={()=>setReading(null)} onClick={event=>{if(event.target===event.currentTarget)setReading(null);}}><button className="op-dialog-close" onClick={()=>setReading(null)} aria-label="Close reading">Close ×</button><h2 id="op-reading-title">{reading===-1?'A new territory for humanity.':reading!==null?`${timeline[reading].year} · ${timeline[reading].title}`:''}</h2>{reading===-1?<p>{introduction}</p>:reading!==null&&<TimelineContent index={reading}/>}</dialog>
    <footer className="op-footer"><span className="op-footer-note">One idea. Every scale. Everywhere.</span><Link to="/chapters" className="op-invitation">Explore the Chapters <ArrowUpRight size={15} /></Link><a className="op-address" href="https://iobs.cc/1p">iobs.cc/1p</a></footer>
  </main>;
}
