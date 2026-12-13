import { lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import CinematicPreviewPage from '../pages/CinematicPreviewPage';

// Keep workspace navigation, access gates and secondary layouts out of the
// homepage's initial module graph. Their original route definitions stay intact.
const ScrollPreviewPage = lazy(() => import('../pages/scroll/ScrollPreviewPage'));
const QuietPreviewPage = lazy(() => import('../pages/quiet/QuietPreviewPage'));
const SecondaryRoutes = lazy(() => import('./SecondaryRoutes'));
export default function AppRoutes() {
  const { pathname } = useLocation();
  if (pathname === '/b1' || pathname === '/b1/') return <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><ScrollPreviewPage /></Suspense>;
  if (pathname === '/b' || pathname === '/b/') return <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><QuietPreviewPage /></Suspense>;
  return pathname === '/' ? <CinematicPreviewPage /> : <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><SecondaryRoutes /></Suspense>;
}
