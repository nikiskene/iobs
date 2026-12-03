import { Link } from 'react-router-dom';
import InstitutePublicFrame from '../components/institute/InstitutePublicFrame';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
export default function NotFoundPage() {
 const {translate:tr}=useAwardSiteContent();
 return <InstitutePublicFrame><main className="ibs-section"><p className="light-eyebrow">{tr('Page not found')}</p><h1 className="text-4xl font-normal">{tr('Let’s find your way back.')}</h1><p className="my-6">{tr('This page may have moved. Explore the Institute or return to your account.')}</p><div className="flex flex-wrap gap-6"><Link className="light-button" to="/">{tr('Explore the Institute')}</Link><Link className="light-link" to="/login">{tr('Log in')}</Link><Link className="light-link" to="/contact">{tr('Contact')}</Link></div></main></InstitutePublicFrame>;
}
