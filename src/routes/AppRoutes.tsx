import { lazy, Suspense } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import ScrollPreviewPage from '../pages/scroll/ScrollPreviewPage';

// Keep workspace navigation, access gates and secondary layouts out of the
// homepage's initial module graph. Their original route definitions stay intact.
const OnePage = lazy(() => import('../pages/onepager/OnePage'));
const SecondaryRoutes = lazy(() => import('./SecondaryRoutes'));
export default function AppRoutes() {
  const { pathname, search, hash } = useLocation();
  if (pathname === '/1p' || pathname === '/1p/') return <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><OnePage /></Suspense>;
  if(['/b','/b/','/b1','/b1/'].includes(pathname))return <Navigate to={{pathname:'/',search,hash}} replace/>;
  return pathname === '/' ? <ScrollPreviewPage /> : <Suspense fallback={<div className="route-loader" aria-label="Loading" />}><SecondaryRoutes /></Suspense>;
}
