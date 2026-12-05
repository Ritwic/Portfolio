import { profile, projects } from './data';

type PageMetadata = { path: string; title: string; description: string; image?: string };

export const routes: PageMetadata[] = [
  {
    path: '/',
    title: 'Ritwik Raj — Senior Frontend Engineer | Angular & React',
    description: profile.summary,
    image: '/art/ritwik.webp',
  },
  {
    path: '/work',
    title: 'Selected Work | Ritwik Raj',
    description:
      'Case studies in real-time dashboards, enterprise applications and frontend architecture.',
    image: '/art/cnc.webp',
  },
  {
    path: '/about',
    title: 'About | Ritwik Raj',
    description:
      'Frontend engineer based in Patna, India, specialising in Angular, React and TypeScript.',
    image: '/art/ritwik.webp',
  },
  {
    path: '/experience',
    title: 'Experience | Ritwik Raj',
    description:
      'Professional experience, technical ownership and engineering outcomes across four roles.',
  },
  {
    path: '/contact',
    title: 'Contact | Ritwik Raj',
    description: 'Get in touch with Ritwik Raj about senior frontend opportunities.',
  },
  ...projects.map((project) => ({
    path: '/work/' + project.slug,
    title: project.title + ' | Ritwik Raj',
    description: project.summary,
    image: project.art ? '/art/' + project.art + '.webp' : undefined,
  })),
];
export const missingRoute = {
  path: '/404',
  title: 'Page Not Found | Ritwik Raj',
  description: 'This page could not be found.',
};
export const pageMetadata = (path: string): (typeof routes)[number] =>
  routes.find((route) => route.path === (path.replace(/\/+$/, '') || '/')) ?? missingRoute;

export const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  sameAs: [profile.linkedin],
  knowsAbout: ['Angular', 'React', 'TypeScript', 'Frontend architecture'],
};
