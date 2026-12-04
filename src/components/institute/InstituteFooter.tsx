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
  const claim = get('light_footer') || get('site_claim');
  const columns = [
    [t('footer.award'), [[t('footer.categories'), '/categories'], [t('footer.judging'), '/judging'], [t('footer.nominate'), '/award/nominate'], [t('footer.enter'), '/enter']]],
    [t('footer.institute'), [['YourOS', '/youros'], [tr('Acknowledgement'), '/acknowledgement'], [t('footer.team'), '/team'], [tr('Cases'), '/thesis'], [t('footer.voices'), '/voices'], [t('footer.assembly'), '/assembly'], [t('footer.experiences'), '/expeditions'], [t('footer.contact'), '/contact']]],
    [t('footer.institutional'), [[tr('Chapters'), '/chapters'], [t('footer.foundingPartners'), '/partners'], [t('footer.governance'), '/judging'], [tr('Log in'), '/login'], [tr('Legal'), '/legal']]],
  ];

  return <>
    <PartnerLogoStripe />
    <footer className="award-footer">
      <div className="award-footer-inner">
        <div className="award-footer-intro"><Link to="/" aria-label={tr("Institute of Beautiful Success")}><InstituteLogo tone="positive" footer /></Link>{claim?.headline && <p>{claim.headline}</p>}</div>
        <div className="award-footer-columns">{columns.map(([title, links]) => <details key={title as string}><summary>{title as string}<span aria-hidden="true">+</span></summary><div>{(links as string[][]).map(([label, href]) => <Link to={href} key={`${label}-${href}`}>{label}</Link>)}</div></details>)}</div>
        <div className="award-footer-base"><span>© {new Date().getFullYear()} <span className="footer-full-name">{tr("Institute of Beautiful Success")}</span><span className="footer-short-name">IOBS</span></span><CookieSettingsLink /><span>{t('footer.edition')}</span></div>
      </div>
    </footer>
  </>;
}
