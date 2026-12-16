import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {ChevronDown} from 'lucide-react';
import {useAuth} from '../../hooks/useAuth';
import {useChapterAccess} from '../../hooks/useChapterAccess';
import {useUnreadMessages} from '../../hooks/messaging/useUnreadMessages';
import {supabase} from '../../lib/supabase';
import {AccountMenu} from '../institute/InstituteHeader';
import {useHomepageContent,safeHomeDestination} from './HomepageBlocks';
export default function HomepageAccount(){
 const {user,profile,isAdmin,hasTeamAccess}=useAuth();const {hasChapterAccess}=useChapterAccess();const unreadCount=useUnreadMessages();const get=useHomepageContent();const location=useLocation(),navigate=useNavigate();const root=useRef<HTMLDivElement>(null);const [open,setOpen]=useState(false),[hasSubmissions,setHasSubmissions]=useState(false);
 useEffect(()=>{setOpen(false);},[location.pathname,location.hash]);
 useEffect(()=>{const close=(e:MouseEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};document.addEventListener('mousedown',close);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('mousedown',close);document.removeEventListener('keydown',escape);};},[]);
 useEffect(()=>{let active=true;if(!user){setHasSubmissions(false);return;}void supabase.from('acknowledgement_nominations').select('id').eq('submitted_by',user.id).limit(1).then(({data})=>{if(active)setHasSubmissions(!!data?.length);});return()=>{active=false;};},[user]);
 const login=get('light_home_action_login');if(!user)return <Link className="b1-account-login" to={safeHomeDestination(login.subheadline)||'/login'}>{login.headline}</Link>;
 const name=profile?.full_name?.trim()||profile?.profile_name?.trim()||'Your profile';
 return <div className="b1-account institute-account" ref={root}><button className="b1-account-trigger" type="button" aria-expanded={open} aria-label={`Open account menu for ${name}`} aria-controls="homepage-account-menu" onClick={()=>setOpen(!open)}>{profile?.photo_url&&<img src={profile.photo_url} alt=""/>}<span>{name}</span><ChevronDown size={15}/>{unreadCount>0&&<b>{unreadCount}</b>}</button>{open&&<div id="homepage-account-menu"><AccountMenu name={name} isAdmin={isAdmin} hasTeamAccess={hasTeamAccess} hasChapterAccess={hasChapterAccess} hasSubmissions={hasSubmissions} unreadCount={unreadCount} logout={()=>{void supabase.auth.signOut().then(()=>{setOpen(false);navigate('/');});}}/></div>}</div>;
}
