import type { ReactNode } from 'react';
import { AuthProvider } from './hooks/useAuth';
import { LocaleProvider } from './providers/LocaleProvider';
import { AwardSiteContentProvider, type AwardSiteContent } from './providers/AwardSiteContentProvider';

export default function Application({ children, initialRows = [], prerendered = false }: {
  children: ReactNode; initialRows?: AwardSiteContent[]; prerendered?: boolean;
}) {
  return <AuthProvider><LocaleProvider prerendered={prerendered}>
    <AwardSiteContentProvider initialRows={initialRows}>{children}</AwardSiteContentProvider>
  </LocaleProvider></AuthProvider>;
}
