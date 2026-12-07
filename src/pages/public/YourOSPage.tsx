import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAwardSiteContent } from '../../providers/AwardSiteContentProvider';
import { useAuth } from '../../hooks/useAuth';
import { emptyIdentityDraft, persistIdentityDraft, readIdentityDraft, validAnswer, type IdentityDraft, type IdentitySuggestion, type SavedIdentity } from '../../components/youros/yourOS';
import '../../components/youros/yourOS.css';

export default function YourOSPage() {
 const {user,loading:authLoading}=useAuth();
 const {get}=useAwardSiteContent();
 const intro=get('your_os_intro');
 const [draft,setDraft]=useState<IdentityDraft>(readIdentityDraft);
 const [busy,setBusy]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[auth,setAuth]=useState(false);
 const [saved,setSaved]=useState<SavedIdentity[]>([]);
 const [suggestionCount,setSuggestionCount]=useState<{total:number;counting_since:string}|null>(null);
 async function refreshSuggestionCount() {
  const {data,error}=await supabase.rpc('get_your_os_suggestion_count');
  if(!error&&Number.isSafeInteger(data?.total)&&data.total>=0&&Number.isFinite(Date.parse(data.counting_since)))setSuggestionCount(data);
 }
 useEffect(()=>{void refreshSuggestionCount();},[]);
 const generationEpoch=useRef(0);
 const heading=useRef<HTMLHeadingElement>(null),lastOwner=useRef<string|undefined>(draft.owner);
 useEffect(()=>persistIdentityDraft(draft),[draft]);
 useEffect(()=>{
  if(authLoading)return;
  let live=true;
  if(lastOwner.current&&lastOwner.current!==user?.id){generationEpoch.current++;setDraft(emptyIdentityDraft());setAuth(false);setNotice('');}
  lastOwner.current=user?.id;setSaved([]);
  if(user)void supabase.from('your_os_identities').select('id,statement,framework,answers,updated_at').order('updated_at',{ascending:false}).limit(20).then(({data,error})=>{if(live&&!error)setSaved(data||[]);});
  return ()=>{live=false;};
 },[user?.id,authLoading]);
 function answer(key:keyof IdentityDraft['answers'],value:string) { setDraft(d=>({...d,answers:{...d.answers,[key]:value},suggestions:[],statement:'',previous:[],request_id:crypto.randomUUID(),save_id:crypto.randomUUID()}));setNotice('');setError(''); }
 function step(value:number){setDraft(d=>({...d,step:value}));setError('');requestAnimationFrame(()=>heading.current?.focus());}
 async function generate(again=false) {
  if(busy)return;setBusy(true);setError('');setNotice('');
  const epoch=generationEpoch.current;
  const previous=again?draft.suggestions.map(s=>s.statement):draft.previous;
  const request_id=again?crypto.randomUUID():draft.request_id;
  setDraft(d=>({...d,request_id,previous,owner:user?.id}));
  try {
   const {data:{session}}=await supabase.auth.getSession();
   const response=await fetch(import.meta.env.VITE_SUPABASE_URL+'/functions/v1/your-os',{method:'POST',headers:{'Content-Type':'application/json',apikey:import.meta.env.VITE_SUPABASE_ANON_KEY||import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,...(session?{Authorization:'Bearer '+session.access_token}:{})},body:JSON.stringify({request_id,answers:draft.answers,previous})});
   const result=await response.json();if(epoch!==generationEpoch.current)return;if(!response.ok){if(result.code!=='pending')setDraft(d=>({...d,request_id:crypto.randomUUID()}));throw new Error(result.error||'Your suggestions could not be completed.');}
   if(!Array.isArray(result.suggestions)||result.suggestions.length!==3)throw new Error('Your suggestions could not be completed.');
   void refreshSuggestionCount();
   setDraft(d=>({...d,suggestions:result.suggestions as IdentitySuggestion[],selected:0,statement:result.suggestions[0].statement,save_id:crypto.randomUUID(),owner:session?.user.id}));
   requestAnimationFrame(()=>document.getElementById('youros-results')?.focus());
  } catch(e){if(epoch===generationEpoch.current)setError(e instanceof Error?e.message:'Please try again. Your answers are still here.');}finally{setBusy(false);}
 }
 async function saveIdentity() {
  setError('');setNotice('');const {data:{session}}=await supabase.auth.getSession();
  if(!session){setAuth(true);return;}setAuth(false);setSaving(true);
  try {
   const {data,error}=await supabase.rpc('save_your_os_identity',{p_id:draft.save_id,p_answers:draft.answers,p_statement:draft.statement.trim(),p_framework:draft.suggestions[draft.selected]?.framework||'custom'});
   if(error)throw new Error('Your identity could not be saved. Please try again.');
   const {data:{session:current}}=await supabase.auth.getSession();if(current?.user.id!==session.user.id)return;
   setDraft(d=>({...d,owner:session.user.id}));setSaved(rows=>[data as SavedIdentity,...rows.filter(row=>row.id!==(data as SavedIdentity).id)]);setNotice('Saved privately to your profile.');
  }catch(e){setError(e instanceof Error?e.message:'Your identity could not be saved.');}finally{setSaving(false);}
 }
 const secondLabel=draft.answers.subject==='individual'?'What do you spend your time doing?':({product:'What do you sell?',service:'How do you help?',administration:'What do you administer?',other:'What does your organization do?'}[draft.answers.activity]);
 const questions=['Is this about you or your organization?', 'What do you do?', 'What makes you special?', 'What are you most proud of?'].map((fallback,i)=>get('your_os_question_'+(i+1))?.headline||fallback);
 const canContinue=draft.step===0||validAnswer(draft.answers[draft.step===1?'doing':draft.step===2?'special':'proud']);
 if(authLoading&&draft.owner)return <main className="youros"><p role="status">Opening your profile…</p></main>;
 return <main className="youros" id="youros">
  <header className="youros-intro"><p className="youros-eyebrow">{intro?.label||'YourOS · Based on WorldOS'}</p><h1>{intro?.headline||'What do you want to be known for?'}</h1><p>{intro?.body||'Four simple questions. Three possible identities. A starting point for the choices you make next.'}</p></header>
  {suggestionCount&&<div className="youros-counter" role="status"><span><strong>{suggestionCount.total.toLocaleString('en-GB')}</strong> {suggestionCount.total===1?'identity suggestion created':'identity suggestions created'}</span><small>Counted since {new Date(suggestionCount.counting_since).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}</small></div>}
  <section className="youros-world" aria-label="WorldOS principles">{[['identity','Identity','Who you want to be.'],['choices','Choices','Decisions that make it real.'],['speed','Speed','Turn intention into action and learn.']].map(([key,title,body])=><div key={key}><h2>{get('your_os_'+key)?.headline||title}</h2><p>{get('your_os_'+key)?.body||body}</p></div>)}</section>
  <div className="youros-workspace"><section className="youros-card" aria-label="Identity creator" aria-busy={busy}>
   <p className="youros-eyebrow">Question {draft.step+1} of 4</p><div className="youros-progress" aria-hidden="true">{questions.map((_,i)=><span key={i} className={i<=draft.step?'is-filled':''}/>)}</div>
   <h2 tabIndex={-1} ref={heading}>{questions[draft.step]}</h2>
   <form onSubmit={e=>{e.preventDefault();if(!canContinue)return;if(draft.step<3)step(draft.step+1);else void generate();}}>
    <fieldset disabled={busy}>
     <legend className="sr-only">{questions[draft.step]}</legend>
     {draft.step===0?<div className="youros-options">{(['individual','organization'] as const).map(value=><label key={value} className={draft.answers.subject===value?'is-selected':''}><input type="radio" name="subject" value={value} checked={draft.answers.subject===value} onChange={()=>answer('subject',value)}/><span>{value==='individual'?'Me':'My organization'}</span><small>{value==='individual'?'An individual identity':'A company, institution, authority or team'}</small></label>)}</div>:<>
      {draft.step===1&&draft.answers.subject==='organization'&&<div className="youros-activity">{(['product','service','administration','other'] as const).map(value=><label key={value}><input type="radio" name="activity" checked={draft.answers.activity===value} onChange={()=>answer('activity',value)}/>{value==='other'?'Something else':value[0].toUpperCase()+value.slice(1)}</label>)}</div>}
      <label className="youros-answer"><span>{draft.step===1?secondLabel:draft.step===3?'Think of a person or moment—not necessarily an award or achievement.':'A few words are enough.'}</span><textarea rows={4} maxLength={320} minLength={2} required value={draft.answers[draft.step===1?'doing':draft.step===2?'special':'proud']} onChange={e=>answer(draft.step===1?'doing':draft.step===2?'special':'proud',e.target.value)} placeholder={draft.step===1?(draft.answers.subject==='individual'?'For example: I organise learning journeys for people.':({product:'For example: shoes, software or food.',service:'For example: we help small businesses with accounting.',administration:'For example: housing at city level, or a national ministry.',other:'Describe your everyday work.'}[draft.answers.activity])) : draft.step===2?'What do people appreciate about you?':'One example is enough.'}/></label>
     </>}
    </fieldset>
    <div className="youros-form-actions">{draft.step>0&&<button type="button" className="youros-secondary" disabled={busy} onClick={()=>step(draft.step-1)}>Back</button>}<button className="youros-primary" disabled={busy||!canContinue}>{busy?'Finding your directions…':draft.step===3?'Create my identities':'Continue'}</button></div>
   </form>
   <p className="youros-fine">No account needed to try. On creation, your four answers go to OpenAI to generate suggestions. Avoid confidential details. Suggestions are cached privately for up to 25 hours. Your draft stays in this tab.</p>
  </section><aside className="youros-aside"><p className="youros-eyebrow">An identity you can use</p><blockquote>“I want to be known as the person who…”</blockquote><p>Or an organization that is more than what it sells. We’ll find different ways to express what your answers reveal.</p><p>An ambition to guide your choices—not a claim you have to prove today.</p></aside></div>
  {busy&&<p role="status">A little creative thinking. Your answers are safe here.</p>}
  {error&&<p role="alert" className="youros-error">{error}</p>}
  {draft.suggestions.length>0&&<section className="youros-results" aria-label="Your identity directions"><h2 id="youros-results" tabIndex={-1}>Which feels most like you?</h2><p>Choose a direction, then make the words your own.</p><div className="youros-directions">{draft.suggestions.map((suggestion,i)=><article key={i} className={'youros-direction '+(draft.selected===i?'is-selected':'')}><button type="button" aria-pressed={draft.selected===i} onClick={()=>{setDraft(d=>({...d,selected:i,statement:suggestion.statement,save_id:crypto.randomUUID()}));setNotice('');}}><span>{suggestion.statement}</span></button><details><summary>Why this direction?</summary><p>{suggestion.why}</p></details></article>)}</div>
   <label className="youros-answer"><span>Your identity · edit freely</span><textarea rows={3} maxLength={500} value={draft.statement} onChange={e=>{setDraft(d=>({...d,statement:e.target.value}));setNotice('');}}/></label>
   <div className="youros-form-actions"><button className="youros-primary" disabled={saving||draft.statement.trim().length<8} onClick={()=>void saveIdentity()}>{saving?'Saving…':'Save my identity'}</button><button className="youros-secondary" onClick={()=>void navigator.clipboard.writeText(draft.statement).then(()=>setNotice('Copied.')).catch(()=>setNotice('Select the text above to copy it.'))}>Copy</button><button className="youros-secondary" disabled={busy} onClick={()=>void generate(true)}>Try another direction</button></div><p className="youros-fine">Saving requires a profile. Saved identities are private; nothing is published. Editing and copying do not call AI.</p>
   {auth&&<YourOSAuth onSuccess={()=>void saveIdentity()} onCancel={()=>setAuth(false)}/>}
   <p className="youros-next">What is one choice you could make this week that would make this identity more real?</p>
  </section>}
  {notice&&<p role="status" className="youros-notice">{notice}</p>}
  {user&&saved.length>0&&<section className="youros-saved"><h2>Your saved identities</h2><p>Private to your profile. Available here and in the app.</p>{saved.map(row=><article key={row.id}><p>{row.statement}</p><small>{row.answers.subject==='individual'?'Individual':'Organization'} · {new Date(row.updated_at).toLocaleDateString()}</small></article>)}</section>}
 </main>;
}
function YourOSAuth({onSuccess,onCancel}:{onSuccess:()=>void;onCancel:()=>void}) {
 const [join,setJoin]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 async function submit(event:FormEvent){event.preventDefault();setBusy(true);setMessage('');try {
  if(join){const {data,error}=await supabase.auth.signUp({email,password,options:{data:{full_name:name},emailRedirectTo:window.location.origin+'/youros'}});if(error)throw error;if(!data.session){setMessage('Check your email to confirm your account, then return to this tab and log in. Your identity is still here.');return;}}
  else {const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;}
  onSuccess();
 }catch{setMessage('Please check your details and try again. Your identity has been kept.');}finally{setBusy(false);}}
 return <section className="youros-auth"><h3>{join?'Create a profile to keep this identity.':'Log in to keep this identity.'}</h3><form onSubmit={e=>void submit(e)}>{join&&<label>Full name<input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)}/></label>}<label>Email<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input type="password" required minLength={6} autoComplete={join?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="youros-primary" disabled={busy}>{busy?'Please wait…':join?'Create profile and save':'Log in and save'}</button></form>{message&&<p role="status">{message}</p>}<button className="youros-secondary" onClick={()=>setJoin(v=>!v)}>{join?'I already have an account':'Create a profile'}</button><button className="youros-secondary" onClick={onCancel}>Keep exploring</button><p className="youros-fine"><Link to="/legal">Privacy and legal</Link></p></section>;
}
