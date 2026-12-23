import CookieSettingsLink from '../privacy/CookieSettingsLink';
// src/components/institute/InstituteFooter.tsx
import { Link } from 'react-router-dom';
import InstituteLogo from '../InstituteLogo';
import { useAwardSiteContent } from '../../providers/AwardSiteContentProvider';
import { useLocale } from '../../providers/LocaleProvider';
import PartnerLogoStripe from './PartnerLogoStripe';

export default function InstituteFooter() {
  const { t } = useLocale();
  const { get, translate: tr } = useAwardSiteContent();
  const claim = get('light_footer');


  return <>
    <PartnerLogoStripe />
    <footer className="award-footer">
      <div className="award-footer-inner">
        <div className="award-footer-intro"><Link to="/" aria-label={tr("Institute of Beautiful Success")}><InstituteLogo tone="positive" footer /></Link>{claim?.is_active && claim.headline && <p>{claim.headline}</p>}</div>
        <nav className="success-footer-links" aria-label="Footer"><Link to="/contact">{t('footer.contact')}</Link><Link to="/legal">{tr('Legal')}</Link></nav>
        <div className="award-footer-base"><span>© {new Date().getFullYear()} <span className="footer-full-name">{tr("Institute of Beautiful Success")}</span><span className="footer-short-name">IOBS</span></span><CookieSettingsLink /><span>{t('footer.edition')}</span></div>
      </div>
    </footer>
  </>;
}
