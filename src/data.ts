export const profile = {
  name: 'Ritwik Raj',
  role: 'Senior Frontend Engineer',
  location: 'Patna, India',
  email: 'rtvkraj16@gmail.com',
  linkedin: 'https://linkedin.com/in/ritwikx',
  resume: '/resume/Ritwik_Raj_Resume_FE.pdf',
  summary:
    'Seven years of building fast, intuitive web applications with Angular, React and TypeScript.',
};

type Project = {
  slug: string;
  title: string;
  technologies: string;
  summary: string;
  context: string;
  approach: string;
  outcome?: string;
  art?: 'cnc' | 'procurement';
};
export const projects: readonly Project[] = [
  {
    slug: 'cnc-monitoring-dashboard',
    title: 'CNC Monitoring Dashboard',
    technologies: 'Angular · WebSockets',
    summary: '10,000+ live events per day.',
    context: 'Machine operators needed a live view of CNC machine events.',
    approach:
      'Built a real-time dashboard using WebSockets to bring machine events into the operator interface.',
    outcome: 'The dashboard processed more than 10,000 live CNC machine events per day.',
    art: 'cnc',
  },
  {
    slug: 'procure-to-pay',
    title: 'Procure to Pay',
    technologies: 'Angular · React Native',
    summary: 'Procurement across web and mobile.',
    context:
      'At Kaar Technologies, I worked on complex procurement workflows across web and mobile.',
    approach:
      'Built reusable Angular modules and form controls with NgRx and unit tests. React and React Native interfaces shared REST APIs and business rules with the Angular app.',
    outcome:
      'Delivered a progressive web app with service workers and Capacitor wrappers for iOS and Android.',
    art: 'procurement',
  },
  {
    slug: 'sidf-itms',
    title: 'SIDF ITMS',
    technologies: 'Angular · Next.js · PrimeNG · RxJS · NgRx · TypeScript',
    summary: 'Frontend delivery and API routing for an enterprise application.',
    context:
      'Led the frontend workstream at Kaar Technologies, working with designers throughout implementation.',
    approach:
      'Implemented Next.js as a middleware layer for API routing between the Angular frontend and backend.',
  },
  {
    slug: 'supplier-relationship-management',
    title: 'Supplier Relationship Management',
    technologies: 'Angular · Angular Material · NG-ZORRO · Swagger',
    summary: 'Independently deployable Angular micro-frontends.',
    context: 'Built supplier management modules at Kaar Technologies.',
    approach:
      'Created reusable Angular components over Swagger-documented REST APIs. Used role-based access, authentication guards, lazy loading and optimised change detection.',
  },
  {
    slug: 'lambda-function-platforms',
    title: 'Lambda Function Platforms',
    technologies: 'Angular · React · React Native · Node.js · Express.js',
    summary: 'Web and mobile interfaces over independent microservices.',
    context:
      'Led frontend architecture while employed by IDS Infotech and deputed to SmDevOps LLP.',
    approach:
      'Built Angular and React interfaces over REST APIs backed by independent Node.js and Express.js microservices. React Native clients shared APIs and Redux Toolkit and Context API state patterns.',
  },
  {
    slug: 'quid-dashboard',
    title: 'QUID Dashboard',
    technologies: 'Angular · REST APIs',
    summary: 'An admin dashboard for an e-learning platform.',
    context: 'Developed the QUID e-learning admin dashboard during my SmDevOps LLP deputation.',
    approach:
      'Integrated backend APIs into Angular to support data-driven administration workflows.',
  },
  {
    slug: 'e-commerce',
    title: 'E-commerce Web and Mobile',
    technologies: 'React · React Native · AdonisJS',
    summary: 'A client portal and e-commerce dashboard.',
    context:
      'Owned the e-commerce dashboard and client portal end to end during my SmDevOps LLP deputation.',
    approach:
      'Built across the React frontend and AdonisJS backend and contributed to the React desktop and React Native mobile applications.',
  },
  {
    slug: 'sensor-u',
    title: 'SENSOR-U',
    technologies: 'Angular · Socket.IO',
    summary: 'Real-time messaging and live data visualisation.',
    context: 'Built a real-time chat application at Edifixio India.',
    approach:
      'Used Socket.IO for instant messaging and live data visualisation, optimising interactions for low latency.',
  },
];

export const experience = [
  {
    company: 'Kaar Technologies',
    role: 'Senior Consultant (Frontend Developer)',
    dates: 'Mar 2024 – Sep 2026',
    summary:
      'Led frontend delivery across three enterprise applications, reduced redundant API calls by 40% through an RxJS refactor and sustained 80% unit test coverage.',
  },
  {
    company: 'IDS Infotech',
    role: 'Senior Software Engineer, Frontend Lead',
    dates: 'Feb 2022 – Feb 2024',
    summary:
      'Direct hire at IDS Infotech, deputed to SmDevOps LLP. Led frontend architecture for Lambda Function platforms and built a WebSocket dashboard processing 10,000+ live CNC events per day.',
    detail:
      'Built React Native clients sharing REST APIs and state patterns with the web platform.',
  },
  {
    company: 'SmDevOps LLP',
    role: 'Software Engineer',
    dates: 'Jan 2021 – Jan 2022',
    summary:
      'Client deputation. Owned the React and AdonisJS e-commerce dashboard and portal, contributed to desktop and mobile apps, and built the Angular QUID e-learning admin dashboard.',
  },
  {
    company: 'Edifixio India',
    role: 'Software Engineer',
    dates: 'Jul 2019 – Aug 2020',
    summary:
      'Built SENSOR-U with Socket.IO for messaging and live data visualisation. Maintained 99% uptime for real-time interfaces and resolved 8–12 bugs per sprint across Angular features.',
  },
];

export const skillGroups = [
  ['Frontend engineering', 'Angular, React, Next.js, React Native, TypeScript, Javascript, SCSS'],
  ['State and architecture', 'RxJS, NgRx, Signals, Redux Toolkit, micro-frontends, PWA'],
  ['APIs and real-time systems', 'REST, Swagger/OpenAPI, WebSockets, Socket.IO, Node.js'],
  ['Testing and accessibility', 'Jasmine, Karma, Jest, unit and integration testing, WCAG 2.1'],
  ['Data visualisation', 'D3.js, Chart.js, Plotly.js, ngx-graph'],
  ['Generative AI', 'LLM APIs, streaming responses, structured output, RAG fundamentals'],
  ['Development tools', 'Storybook, Git, Vite, Webpack, GitHub Actions, Jenkins'],
] as const;
