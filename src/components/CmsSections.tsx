import { Children, isValidElement, type ReactNode } from 'react';
import { useAwardSiteContent } from '../providers/AwardSiteContentProvider';
/** The CMS controls ordering and publishing without allowing arbitrary HTML. */
export default function CmsSections({ children }: { children: ReactNode }) {
 const { get } = useAwardSiteContent();
 return <>{Children.toArray(children).filter(child => {
  if (!isValidElement<{ 'data-cms-key'?: string }>(child)) return true;
  const key=child.props['data-cms-key'];
  return !key || get(key)?.is_active !== false;
 }).sort((a,b) => {
  const order=(child:ReactNode) => isValidElement<{ 'data-cms-key'?: string }>(child) && child.props['data-cms-key'] ? get(child.props['data-cms-key'])?.display_order ?? 999 : 999;
  return order(a)-order(b);
 })}</>;
}
