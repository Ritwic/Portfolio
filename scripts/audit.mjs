import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const origin = 'http://127.0.0.1:4174';
const server = spawn(process.execPath, ['scripts/serve.mjs'], {
  env: { ...process.env, PORT: '4174' },
  stdio: ['ignore', 'pipe', 'inherit'],
});

try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(([code]) => {
      throw new Error('Preview failed: ' + code);
    }),
  ]);
  await mkdir('reports', { recursive: true });
  for (const mode of ['mobile', 'desktop']) {
    const report = 'reports/lighthouse-' + mode + '.json';
    const args = [
      'node_modules/lighthouse/cli/index.js',
      origin,
      '--output=json',
      '--output-path=' + report,
      '--quiet',
      '--chrome-flags=--headless=new --disable-gpu',
      ...(mode === 'desktop' ? ['--preset=desktop'] : []),
    ];
    const child = spawn(process.execPath, args, {
      env: { ...process.env, CHROME_PATH: process.env.CHROME_PATH || chromium.executablePath() },
      stdio: 'inherit',
    });
    const [code] = await once(child, 'exit');
    if (code !== 0) throw new Error('Lighthouse failed: ' + code);
    const { categories, audits } = JSON.parse(await readFile(report, 'utf8'));
    const scores = Object.fromEntries(
      Object.entries(categories).map(([name, category]) => [
        name,
        Math.round(category.score * 100),
      ]),
    );
    console.log(mode, scores, {
      LCP: audits['largest-contentful-paint'].displayValue,
      CLS: audits['cumulative-layout-shift'].displayValue,
      TBT: audits['total-blocking-time'].displayValue,
    });
  }
} finally {
  server.kill();
}
