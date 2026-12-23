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
  const columns = [
    ['Beautiful Success', [['The Institute','/about'],['Principles & rays','/principles'],['Acknowledgements','/acknowledgement'],['Chapters','/chapters'],['Team','/team'],['Cases','/thesis'],['Assembly','/assembly'],['Experiences','/expeditions']]],
    ['YOUR Beautiful Success', [['Your Beautiful Success','/your'],['Identity engine','/youros'],['Voices','/voices'],['Your Beautiful Success Guide','/your/guide']]],
    [t('footer.institutional'), [[t('footer.categories'),'/categories'],[t('footer.judging'),'/judging'],[t('footer.enter'),'/enter'],[t('footer.foundingPartners'),'/partners'],[t('footer.contact'),'/contact'],[tr('Legal'),'/legal']]],
  ];

  return <>
    <PartnerLogoStripe />
    <footer className="award-footer">
      <div className="award-footer-inner">
        <div className="award-footer-intro"><Link to="/" aria-label={tr("Institute of Beautiful Success")}><InstituteLogo tone="positive" footer /></Link>{claim?.is_active && claim.headline && <p>{claim.headline}</p>}</div>
        <div className="award-footer-columns">{columns.map(([title, links]) => <details key={title as string}><summary>{title as string}<span aria-hidden="true">+</span></summary><div>{(links as string[][]).map(([label, href]) => <Link to={href} key={`${label}-${href}`}>{label}</Link>)}</div></details>)}</div>
        <div className="award-footer-base"><span>© {new Date().getFullYear()} <span className="footer-full-name">{tr("Institute of Beautiful Success")}</span><span className="footer-short-name">IOBS</span></span><CookieSettingsLink /><span>{t('footer.edition')}</span></div>
      </div>
    </footer>
  </>;
}
