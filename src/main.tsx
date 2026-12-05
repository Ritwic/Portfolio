import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import '@fontsource/anton/latin-400.css';
import '@fontsource-variable/inter/wght.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import './global.scss';
import { appRoutes } from './App';

const container = document.getElementById('root');
if (!container) throw new Error('The application root is missing.');
const app = (
  <StrictMode>
    <RouterProvider router={createBrowserRouter(appRoutes)} />
  </StrictMode>
);
if (container.dataset.route === (location.pathname.replace(/\/+$/, '') || '/'))
  hydrateRoot(container, app);
else createRoot(container).render(app);
