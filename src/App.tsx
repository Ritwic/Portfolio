import { Outlet, type RouteObject } from 'react-router';
import { Layout } from './components';
import { Home } from './Home';
import { Work, ProjectDetail } from './Work';
import { About } from './About';
import { Experience } from './Experience';
import { Contact } from './Contact';
import { NotFound } from './NotFound';

export const appRoutes: RouteObject[] = [
  {
    element: (
      <Layout>
        <Outlet />
      </Layout>
    ),
    children: [
      { index: true, element: <Home /> },
      { path: 'work', element: <Work /> },
      { path: 'work/:slug', element: <ProjectDetail /> },
      { path: 'about', element: <About /> },
      { path: 'experience', element: <Experience /> },
      { path: 'contact', element: <Contact /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
