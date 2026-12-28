import {Link,useLocation} from 'react-router-dom';
import './successNavigation.css';
import {isYourSuccessLocation} from '../../lib/yourSuccess';
const instituteLinks=[
 {label:'The Institute',to:'/#institute'},
 {label:'Principles',to:'/principles'},
 {label:'Chapters',to:'/chapters'},
 {label:'Showcases',to:'/acknowledgement'},
];
const personalLinks=[
 {label:'YourOS',to:'/youros'},
 {label:'Recognize Beautiful Success',to:'/acknowledgement/nominate'},
 {label:'Guide',to:'/your/guide'},
];
export default function SuccessNavigation(){
 const {pathname,search,hash}=useLocation();
 const personal=isYourSuccessLocation(pathname,search);
 return <>
  <nav className="success-navigation" aria-label="Main navigation"><Link to="/" aria-current={!personal?'page':undefined}>Beautiful Success</Link><span aria-hidden="true">|</span><Link to="/your" aria-current={personal?'page':undefined}>YOUR Beautiful Success</Link></nav>
  <nav className="success-subnavigation" aria-label={personal?'YOUR Beautiful Success navigation':'Beautiful Success navigation'}>
   {(personal?personalLinks:instituteLinks).map(({label,to})=><Link key={to} to={to} aria-current={(to.includes('#')?pathname==='/'&&hash==='#institute':pathname===to||pathname.startsWith(to+'/'))?'page':undefined}>{label}</Link>)}
  </nav>
 </>;
}
