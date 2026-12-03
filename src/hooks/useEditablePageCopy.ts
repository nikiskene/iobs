import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
/** Applies editorial overrides to page dictionaries, never database records or IDs. */
export function useEditablePageCopy<T>(copy:T):T {
 const { translate }=useAwardSiteContent();
 function visit(value:unknown):unknown {
  if(typeof value==='string') return translate(value);
  if(Array.isArray(value)) return value.map(visit);
  if(value && typeof value==='object') return Object.fromEntries(Object.entries(value).map(([key,item])=>[key,visit(item)]));
  return value;
 }
 return visit(copy) as T;
}
