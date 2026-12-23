import {useEffect} from 'react';
import {Link} from 'react-router-dom';
import InstitutePublicFrame from '../../components/institute/InstitutePublicFrame';
export default function YourBeautifulSuccessPage(){
 useEffect(()=>{document.title='YOUR Beautiful Success · IOBS';},[]);
 return <InstitutePublicFrame><main className="your-success">
  <p className="light-eyebrow">YOUR Beautiful Success</p>
  <h1>What do you want to make possible?</h1>
  <p className="your-success-intro">Your ambition. Your choices. The difference they make. Explore what you could be known for and how you want to act.</p>
  <div className="your-success-options">
   <article><span>01 · Identity</span><h2>What could you be known for?</h2><p>Use the YourOS identity engine to explore possible identities and find a starting point for your choices.</p><Link to="/youros">Explore your identity →</Link></article>
   <article><span>02 · Your perspective</span><h2>What does Beautiful Success mean to you?</h2><p>Explore other perspectives in Voices and contribute your own.</p><Link to="/voices">Explore Voices →</Link></article>
   <article><span>03 · Your choices</span><h2>Your Beautiful Success Guide</h2><p>Examine your ambition through the five principles. Challenge assumptions, consider consequences and choose a concrete next step.</p><Link to="/your/guide">Open your guide →</Link><small>Sign-in and existing administrator approval are required. Conversations remain private.</small></article>
  </div>
  <p className="your-success-responsibility">The guide uses AI to help you question and develop your thinking. You decide what you stand for and how you act.</p>
 </main></InstitutePublicFrame>;
}
