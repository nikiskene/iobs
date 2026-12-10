import { lazy, Suspense } from 'react';
import { useLocation } from 'react-router-dom';
import CinematicPreviewPage from '../pages/CinematicPreviewPage';

// Keep workspace navigation, access gates and secondary layouts out of the
// homepage's initial module graph. Their original route definitions stay intact.
const SecondaryRoutes = lazy(() => import('./SecondaryRoutes'));
export default function AppRoutes() {
  const { pathname } = useLocation();
  return ['/', '/b', '/b/'].includes(pathname) ? <CinematicPreviewPage /> : <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><SecondaryRoutes /></Suspense>;
}
