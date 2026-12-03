import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import Application from './Application';
import App from './App';
import type { AwardSiteContent } from './providers/AwardSiteContentProvider';

export function renderHome(initialRows: AwardSiteContent[]) {
  return renderToString(<Application initialRows={initialRows} prerendered>
    <StaticRouter location="/"><App prerendered /></StaticRouter>
  </Application>);
}
