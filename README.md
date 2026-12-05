# Ritwik Raj · Senior Frontend Engineer

A Swiss-editorial portfolio built with React, strict TypeScript, Vite, React Router, SCSS and CSS Modules. The source photograph drives an interactive Canvas halftone. GSAP and ScrollTrigger handle route and scroll motion, and native browser APIs handle the menu, clipboard and résumé download.

## Run locally

Use Node.js 22.19+ or 24+.

```sh
npm ci
npm run dev
```

Vite prints the local URL. To preview the production build with directory indexes and an HTTP 404 response, run:

```sh
npm run build
npm run preview
```

## Content and design

- Edit `src/data.ts` for contact details, employment, skills and project case studies. A project’s slug determines its URL under `/work/`. Project covers are optional.
- Edit `src/routes.ts` for page metadata. Project metadata follows the project records.
- Replace `public/resume/Ritwik_Raj_Resume_FE.pdf` to keep the existing résumé URL, or update the résumé path in `src/data.ts`.
- Edit design tokens and shared layouts in `src/global.scss`. The homepage has its own module in `src/Home.module.scss`. Fontsource provides the self-hosted fonts, and their licenses are in `public/licenses/`.
- The page components live in `src/`. `src/components.tsx` contains the shared navigation and page chrome, `src/motion.ts` contains GSAP motion, and `src/halftone.ts` contains the Canvas renderer.
- The CNC and procurement covers use artwork cropped from the supplied Work design. They are illustrations. The paper plane is a local SVG.

### Replace the photograph

The site uses three portrait asset types, with responsive variants for both visible portraits:

| File in `public/art/`                                          | Purpose                                               |
| -------------------------------------------------------------- | ----------------------------------------------------- |
| `ritwik.webp`, `ritwik-small.webp`                             | Monochrome About portrait                             |
| `portrait-source.webp`                                         | Transparent, tone-adjusted source for Canvas sampling |
| `portrait.webp`, `portrait-medium.webp`, `portrait-small.webp` | Pre-rendered transparent halftone fallback            |

For the supplied references, `python scripts/prepare-assets.py "<reference directory>" "<original résumé PDF>"` regenerates these assets with Pillow. The cutout relies on the supplied photo’s light, neutral backdrop. For a replacement, adapt the silhouette detection and crop to the new photo, or supply an equivalent transparent WebP cutout. Update the image dimensions and CSS aspect ratio if the new framing changes.

To tune the effect, adjust the dot spacing and luminance-to-radius conversion in `sampleDots` in `src/halftone.ts`, then mirror the change in the asset generator for the static variants. Adjust `interaction` in the Canvas module for pointer radius, displacement, spring stiffness and damping.

## Checks

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
npm run audit:site
```

Playwright saves 25 full-page screenshots for the five primary pages under `screenshots/`. The final run passed 31 browser checks across Chromium, Firefox and WebKit. The intermediate-width resize check runs in Chromium.

The production homepage scored 100 in Performance, Accessibility, Best Practices and SEO in both Lighthouse presets. Mobile LCP was 1.8 s with CLS 0.008. Desktop LCP was 0.4 s with CLS 0.01. The raw reports are in `reports/`. These are local lab measurements. Field Core Web Vitals and INP require traffic on a deployed origin.

## Build and deploy

Set `VITE_SITE_URL` to the public origin in your host’s build settings, or copy `.env.example` to `.env.production.local`. The build generates canonical URLs, absolute social image URLs and `sitemap.xml` when an origin is configured. The build pre-renders every portfolio and project route into directory-index HTML and generates `404.html`.

- **Vercel** uses the included `vercel.json`. Import the repository, configure the environment variable and deploy `dist/` using `npm run build`.
- **Netlify** uses the included `netlify.toml`. Configure the environment variable and deploy with the provided build settings. Netlify serves the generated `404.html` for missing URLs.
- **Conventional static hosting** serves `dist/` as the site root. Enable directory indexes for paths like `/work/procure-to-pay` and configure the server to return `404.html` with status 404 for missing paths. Use HTTPS for clipboard access in production.

The app expects root-relative URLs at the origin root. The visual references use synthetic images and inconsistent margins across pages. This implementation uses the supplied portrait, a consistent global header and responsive editorial layouts.
