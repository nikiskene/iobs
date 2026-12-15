import {HomeMarkdown,useHomepageContent,safeHomeDestination} from '../../components/homepage/HomepageBlocks';
import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useBeauAccess } from '../../hooks/useBeauAccess';
const BeauPage=lazy(()=>import('../beau/BeauPage'));
export default function QuietBeau({homepage=false,preview=false}:{homepage?:boolean;preview?:boolean}){
 const get=useHomepageContent();
 const {user,loading}=useAuth();
 const {hasBeauAccess,beauAccessLoading}=useBeauAccess();
 if(preview)return <p className="quiet-note">The interactive BEAU workspace is disabled in this content preview.</p>;
 if(loading||user&&beauAccessLoading)return <p className="quiet-note" role="status">Checking your BEAU access…</p>;
 if(homepage&&!user){const row=get('light_home_beau_signedout');return <div className="quiet-prose"><HomeMarkdown text={row.body}/><Link className="quiet-action" to={safeHomeDestination(row.subheadline)||'/login?returnTo=%2F%23beau'}>{row.headline} ↗</Link></div>;}
 if(homepage&&!hasBeauAccess){const row=get('light_home_beau_pending');return <div className="quiet-prose"><HomeMarkdown text={row.body}/><Link className="quiet-action" to={safeHomeDestination(row.subheadline)||'/contact'}>{row.headline} ↗</Link></div>;}
 if(!user)return <div className="quiet-prose"><p>Think through a question with BEAU, your Beautiful Success companion. Your conversation will appear right here.</p><p>Sign in with an account approved for BEAU to begin. Your conversations remain private.</p><Link className="quiet-action" to="/login?returnTo=%2Fb%3Fsection%3Dbeau%26item%3Doverview">Sign in to BEAU ↗</Link></div>;
 if(!hasBeauAccess)return <div className="quiet-prose"><p>BEAU access needs to be approved by an administrator. Once your account has access, your conversations will open here.</p><Link className="quiet-action" to="/contact">Ask about BEAU access ↗</Link></div>;
 return <div className="quiet-beau"><Suspense fallback={<p role="status">Opening your BEAU workspace…</p>}><BeauPage embedded/></Suspense></div>;
}
