import {Link,useLocation} from 'react-router-dom';
import './successNavigation.css';
export default function SuccessNavigation(){
 const {pathname}=useLocation();
 const personal=/^\/(your(?:\/|$)|youros(?:\/|$)|your-os(?:\/|$)|voices(?:\/|$)|beau(?:\/|$))/.test(pathname);
 return <nav className="success-navigation" aria-label="Main navigation"><Link to="/" aria-current={!personal?'page':undefined}>Beautiful Success</Link><span aria-hidden="true">|</span><Link to="/your" aria-current={personal?'page':undefined}>YOUR Beautiful Success</Link></nav>;
}
