import LightTheme from './components/LightTheme';
// src/App.tsx

import { CookieConsentProvider } from './providers/CookieConsentProvider';
import { NominationModeProvider } from './providers/NominationModeProvider';
import { ImpactScaleProvider } from './providers/ImpactScaleProvider';
import AppRoutes from './routes/AppRoutes';
import ScrollToTop from './routes/ScrollToTop';

export default function App({ prerendered = false }: { prerendered?: boolean }) {
  return (
    <LightTheme><CookieConsentProvider prerendered={prerendered}>
      <ScrollToTop />
      <ImpactScaleProvider><NominationModeProvider>
        <AppRoutes />
      </NominationModeProvider></ImpactScaleProvider>
    </CookieConsentProvider></LightTheme>
  );
}
