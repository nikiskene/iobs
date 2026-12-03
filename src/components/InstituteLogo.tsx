import positiveLogo from '../assets/institute-logo-positive.webp';
import positiveLogoSmall from '../assets/institute-logo-positive-small.webp';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
import { parseLightDesign } from '../content/lightDesign';
import { AWARD_ASSETS } from '../content/awardAssets';
import './instituteLogo.css';

const INSTITUTE_LOGOS = {
  negative: 'https://bunfdlazirfheomhvjdz.supabase.co/storage/v1/object/public/homepage-media/logo/IOBS%20Complete%20Logo%20neg.png',
  positive: positiveLogo,
};

/** Keep the artwork's intrinsic proportions; theme follows its actual surface. */
export default function InstituteLogo({ tone = 'negative', compactOnMobile = false, footer = false }: {
  tone?: keyof typeof INSTITUTE_LOGOS;
  compactOnMobile?: boolean;
  footer?: boolean;
}) {
  const { get } = useAwardSiteContent();
  const customLogo = parseLightDesign(get('light_design')?.body).logoUrl;
  return <picture className={`institute-brand${compactOnMobile ? ' institute-brand-responsive' : ''}`}>
    {compactOnMobile && !customLogo && <source media="(max-width: 479px)" srcSet={tone === 'negative' ? AWARD_ASSETS.circleDark : AWARD_ASSETS.circleLight} />}
    <img src={customLogo || INSTITUTE_LOGOS[tone]} srcSet={!customLogo && tone === 'positive' ? `${positiveLogoSmall} 432w, ${positiveLogo} 864w` : undefined} sizes={footer ? '(max-width: 600px) calc(100vw - 92px), 360px' : '(max-width: 600px) 158px, 210px'} alt="Institute of Beautiful Success" width={tone === 'negative' ? 1739 : 1726} height={tone === 'negative' ? 471 : 472} loading={footer ? 'lazy' : 'eager'} decoding="async" />
  </picture>;
}
