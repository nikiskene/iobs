import { useAwardSiteContent } from '../../providers/AwardSiteContentProvider';
import ResponsivePublicImage from '../../components/ResponsivePublicImage';
import { safeWebUrl } from '../../lib/acknowledgements';
export default function HomepageImage({slot}:{slot:string}) {
 const {rows,previewKey}=useAwardSiteContent();
 const row=rows.find(item=>item.content_key===`light_home_image_${slot}`);
 const localPreview=previewKey===row?.content_key&&row?.media_url?.startsWith('blob:');
 if(!row?.is_active||(!localPreview&&!safeWebUrl(row.media_url||'')))return null;
 return <figure data-cms-key={row.content_key} className={`b1-editorial-image b1-image-${slot}`}>{localPreview?<img src={row.media_url!} alt={row.subheadline||''}/>:<ResponsivePublicImage src={row.media_url!} alt={row.subheadline||''} sizes="(max-width:760px) 90vw, 75vw" loading="lazy"/>}{row.body&&<figcaption>{row.body}</figcaption>}</figure>;
}
