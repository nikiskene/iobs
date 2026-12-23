import {Link,useLocation} from 'react-router-dom';
import './successNavigation.css';
import {isYourSuccessLocation} from '../../lib/yourSuccess';
export default function SuccessNavigation(){
 const {pathname,search}=useLocation();
 const personal=isYourSuccessLocation(pathname,search);
 return <nav className="success-navigation" aria-label="Main navigation"><Link to="/" aria-current={!personal?'page':undefined}>Beautiful Success</Link><span aria-hidden="true">|</span><Link to="/your" aria-current={personal?'page':undefined}>YOUR Beautiful Success</Link></nav>;
}
