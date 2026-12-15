import { principles } from '../components/cinematic/content';
import { lightSiteDefaults } from './lightSiteContent';
import type { AwardSiteContent } from '../providers/AwardSiteContentProvider';

// Keep the existing question-design keys; older defaults split a question over
// several fields. Saved prose is used verbatim rather than rewritten for display.
export function homepagePrinciple(principle: typeof principles[number], row?: AwardSiteContent) {
 const id=principle.name.toLowerCase();
 const fallback=lightSiteDefaults(row?.locale||'en').find(item=>item.content_key===`light_question_${id}`)!;
 const name=principle.name[0]+principle.name.slice(1).toLowerCase();
 const descriptor=row?.label && row.label!==fallback.label && row.label.toLowerCase()!==id ? row.label : '';
 return {
  ...principle, id, name, descriptor, active:row?.is_active!==false,
  question:row?.section==='homepage_current' ? row.headline||'' : row?.headline && row.headline!==fallback.headline ? row.headline : principle.question,
  contrast:row?.section==='homepage_current' ? row.subheadline : row?.subheadline && row.subheadline!==fallback.subheadline ? row.subheadline : fallback.body,
  body:row?.section==='homepage_current' ? row.body : row && row.body!==fallback.body ? row.body : principle.body.replace(/\bthey\b/g,'you').replace(/\btheir\b/g,'your'),
 };
}
