import LightTheme from './components/LightTheme';
// src/App.tsx

import { CookieConsentProvider } from './providers/CookieConsentProvider';
import { Suspense } from 'react';
import { NominationModeProvider } from './providers/NominationModeProvider';
import { BrowserRouter } from 'react-router-dom';
import { ImpactScaleProvider } from './providers/ImpactScaleProvider';
import AppRoutes from './routes/AppRoutes';
import ScrollToTop from './routes/ScrollToTop';

export default function App() {
  return (
    <BrowserRouter><LightTheme><CookieConsentProvider>
      <ScrollToTop />
      <ImpactScaleProvider><NominationModeProvider>
        <Suspense fallback={<div className="route-loader" aria-label="Loading" />}>
          <AppRoutes />
        </Suspense>
      </NominationModeProvider></ImpactScaleProvider>
    </CookieConsentProvider></LightTheme></BrowserRouter>
  );
}
