import { lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import ScrollPreviewPage from '../pages/scroll/ScrollPreviewPage';

// Keep workspace navigation, access gates and secondary layouts out of the
// homepage's initial module graph. Their original route definitions stay intact.
const QuietPreviewPage = lazy(() => import('../pages/quiet/QuietPreviewPage'));
const OnePage = lazy(() => import('../pages/onepager/OnePage'));
const SecondaryRoutes = lazy(() => import('./SecondaryRoutes'));
export default function AppRoutes() {
  const { pathname } = useLocation();
  if (pathname === '/1p' || pathname === '/1p/') return <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><OnePage /></Suspense>;
  if (pathname === '/b1' || pathname === '/b1/') return <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><ScrollPreviewPage /></Suspense>;
  if (pathname === '/b' || pathname === '/b/') return <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><QuietPreviewPage /></Suspense>;
  return pathname === '/' ? <ScrollPreviewPage /> : <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><SecondaryRoutes /></Suspense>;
}
