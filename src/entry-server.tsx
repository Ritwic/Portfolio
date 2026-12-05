import { renderToString } from 'react-dom/server';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { appRoutes } from './App';

export { missingRoute, person, routes } from './routes';

export function render(pathname: string) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [pathname] });
  return renderToString(<RouterProvider router={router} />);
}
