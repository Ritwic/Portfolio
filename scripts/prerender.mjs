import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { loadEnv } from 'vite';
import { missingRoute, person, render, routes } from '../.prerender/entry-server.js';

const env = loadEnv('production', process.cwd(), 'VITE_');
const configured = env.VITE_SITE_URL;
const base = configured ? new URL(configured).origin : undefined;
const template = await readFile('dist/index.html', 'utf8');
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );

for (const route of [...routes, missingRoute]) {
  const output =
    route.path === missingRoute.path ? 'dist/404.html' : join('dist', route.path, 'index.html');
  const description = escape(route.description);
  const title = escape(route.title);
  const image = route.image ?? '/art/ritwik.webp';
  const url = base ? escape(base + route.path) : undefined;
  const metadata = [
    url && route !== missingRoute && `<link rel="canonical" href="${url}" />`,
    url && `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${escape((base ?? '') + image)}" />`,
    route.path === '/' &&
      `<script type="application/ld+json">${JSON.stringify(base ? { ...person, url: base } : person).replaceAll('<', '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n');
  const markup = render(route.path);
  const html = template
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`)
    .replace(
      /(<meta (?:name|property)="(?:description|og:description)" content=")[^"]*/g,
      (_, start) => start + description,
    )
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, start) => start + title)
    .replace(
      /(<meta property="og:image" content=")[^"]*/,
      (_, start) => start + escape((base ?? '') + image),
    )
    .replace(
      'content="index, follow"',
      route === missingRoute ? 'content="noindex"' : 'content="index, follow"',
    )
    .replace('</head>', () => metadata + '\n</head>')
    .replace(
      '<div id="root"></div>',
      () => `<div id="root" data-route="${route.path}">${markup}</div>`,
    );
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, html);
}
const sitemap = base ? `Sitemap: ${base}/sitemap.xml\n` : '';
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\n' + sitemap);
if (base) {
  const urls = routes
    .map((route) => `  <url><loc>${escape(base + route.path)}</loc></url>`)
    .join('\n');
  await writeFile(
    'dist/sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
}
