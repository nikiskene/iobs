import type { AwardSiteContent } from '../providers/AwardSiteContentProvider';
import type { Locale } from '../providers/LocaleProvider';
/** Public markers hide built-in fallbacks without publishing private draft text. */
export function applyPublication(rows: AwardSiteContent[], stored: AwardSiteContent[], locale: Locale): AwardSiteContent[] {
 const hidden=new Map<string,boolean>();
 for(const language of locale==='en'?['en']:['en',locale]) {
  for(const row of stored) if(row.section==='publication' && row.locale===language && row.label && ['hidden','visible'].includes(row.body || '')) hidden.set(row.label,row.body==='hidden');
 }
 return rows.map(row=>hidden.has(row.content_key)?{...row,is_active:!hidden.get(row.content_key)}:row);
}
export function publicationMarker(row: AwardSiteContent, locale: Locale) {
 const contentKey=`visibility_${row.content_key}${locale==='en'?'':`__${locale}`}`;
 return {locale,content_key:contentKey,section:'publication',label:row.content_key,headline:null,subheadline:null,body:row.is_active?'visible':'hidden',media_url:null,media_path:null,display_order:row.display_order,is_active:true,updated_at:new Date().toISOString()};
}
