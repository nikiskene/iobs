import { Link } from 'react-router-dom';
import InstitutePublicFrame from '../components/institute/InstitutePublicFrame';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
import { PRINCIPLE_KEYS, HOME_V3_SCALES } from '../content/homeV3Content';
export default function LightPrinciplesPage() {
 const {get,translate:tr}=useAwardSiteContent();
 const intro=get('light_principles');
 return <InstitutePublicFrame><main><section className="ibs-page-hero"><p className="ibs-eyebrow">{intro?.label}</p><div><h1>{intro?.headline}</h1><p>{intro?.body}</p></div></section>
 <div className="light-principles-detail">{PRINCIPLE_KEYS.map(key=>{const row=get(key);return row?.is_active ? <section id={key} className="ibs-section" key={key}><p className="light-eyebrow">{row.label}</p><h2>{row.headline}</h2><p>{row.body || row.subheadline}</p></section>:null;})}</div>
 <section className="ibs-section"><p className="light-eyebrow">{tr('Scales of impact')}</p><h2>{get('v3_scale')?.headline}</h2><p className="my-6 max-w-2xl whitespace-pre-line">{get('v3_scale')?.body}</p><div className="light-scale-options">{HOME_V3_SCALES.map(scale=><span key={scale.id}>{tr(scale.label)}</span>)}</div></section>
 <section className="ibs-section"><Link className="light-button" to="/acknowledgement">{tr('Explore acknowledgements')}</Link></section></main></InstitutePublicFrame>;
}
