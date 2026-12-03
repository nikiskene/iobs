import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import Application from './Application';
import './index.css';
import './styles/fonts.css';
import './styles/lightPlatform.css';

const root = document.getElementById('root')!;
const prerendered = root.dataset.prerendered === 'home' && location.pathname === '/';
const initialRows = prerendered ? JSON.parse(document.getElementById('iobs-public-content')?.textContent || '[]') : [];
const application = <StrictMode><Application initialRows={initialRows} prerendered={prerendered}>
  <BrowserRouter><App prerendered={prerendered} /></BrowserRouter>
</Application></StrictMode>;
if (prerendered) hydrateRoot(root, application);
else createRoot(root).render(application);
