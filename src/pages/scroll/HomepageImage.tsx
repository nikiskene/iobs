import { useAwardSiteContent } from '../../providers/AwardSiteContentProvider';
import ResponsivePublicImage from '../../components/ResponsivePublicImage';
import { safeWebUrl } from '../../lib/acknowledgements';
export default function HomepageImage({slot}:{slot:string}) {
 const {rows}=useAwardSiteContent();
 const row=rows.find(item=>item.content_key===`light_home_image_${slot}`);
 if(!row?.is_active||!safeWebUrl(row.media_url||''))return null;
 return <figure className={`b1-editorial-image b1-image-${slot}`}><ResponsivePublicImage src={row.media_url!} alt={row.subheadline||''} sizes="(max-width:760px) 90vw, 75vw" loading="lazy"/>{row.body&&<figcaption>{row.body}</figcaption>}</figure>;
}
