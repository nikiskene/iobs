import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Mail, Printer } from 'lucide-react';
import './onePage.css';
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
export default function OnePage() {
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
      <div className="op-opening-copy"><p className="op-label">A new territory for humanity</p><h1 id="op-title">Beautiful <em>Success.</em></h1><p className="op-definition">The more successful it becomes,<br className="op-desktop-break" /> the better it is for humans and non-humans.</p></div>
      <div className="op-provocation"><div className="op-sun" aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} style={{ transform: `rotate(${i * 25.714}deg)` }} />)}</div><p>Every success produces someone<br /> who did not succeed.</p><p>What if we could change that?</p></div>
    </section>

    <div className="op-body">
      <section className="op-shift" aria-labelledby="op-shift-title"><p className="op-label">01 / The thinking</p><h2 id="op-shift-title">The shift.</h2><p className="op-theory">Human needs as a foundation for humanity’s needs.<span className="op-detail"> Our five principles begin with Maslow’s human needs.</span></p><p className="op-shift-line">From linear desires to exponential thinking.</p>
        <ol className="op-principles">{principles.map(([name, from, to], i) => <li key={name}><span className="op-number">0{i + 1}</span><div><Link to="/principles" className="op-principle-name">{name}<ArrowUpRight size={12} /></Link><p><span className="op-from">{from}</span><span className="op-to"><span aria-label="to">→</span> {to}</span></p></div></li>)}</ol>
        <p className="op-create-note op-detail">What skills could we unlock if our energy weren’t spent on locking things away?</p>
      </section>

      <section className="op-reach" aria-labelledby="op-reach-title"><p className="op-label">02 / The reach</p><h2 id="op-reach-title">Seven rays.</h2><p className="op-reach-intro">Who can achieve<br className="op-desktop-break" /> Beautiful Success?</p><ol className="op-rays">{rays.map(([name, note], i) => <li key={name}><span className="op-ray-number">{i + 1}</span><span>{name}{note && <small>{note}</small>}</span></li>)}</ol><p className="op-detail op-reach-note">Impact needs leverage.<br />Responsibility doesn’t stop there.</p></section>

      <section className="op-chapters" aria-labelledby="op-chapters-title"><p className="op-label">03 / The Chapters</p><h2 id="op-chapters-title"><span className="op-seed">Don’t grow a seed.<br /></span><em>Plant an acre.</em></h2><p className="op-chapter-intro">Beautiful Success can grow and take shape from every corner of the world.<span className="op-detail"> This is not a Eurocentric vision of a new world. This is humanity redefining its territory.</span></p><div className="op-chapter-actions">{chapters.map(([name, copy, href]) => <Link key={name} to={href}><span><strong>{name}</strong><span className="op-action-copy">{copy}</span></span><ArrowUpRight size={15} /></Link>)}</div><p className="op-snowflake op-detail">“No snowflake in an avalanche ever feels responsible.”</p></section>
    </div>
    <footer className="op-footer"><span className="op-footer-note">One idea. Every scale. Everywhere.</span><Link to="/chapters" className="op-invitation">Explore the Chapters <ArrowUpRight size={15} /></Link><a className="op-address" href="https://iobs.cc/1p">iobs.cc/1p</a></footer>
  </main>;
}
