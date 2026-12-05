import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { projects } from '../../src/data';

const pages = [
  ['home', '/', 'I BUILD INTERFACES.'],
  ['work', '/work', 'Selected work.'],
  ['about', '/about', 'About me.'],
  ['experience', '/experience', 'Experience.'],
  ['contact', '/contact', 'Let’s talk.'],
] as const;
const sizes = [
  ['desktop', 1440, 1000],
  ['laptop', 1366, 768],
  ['tablet', 768, 1024],
  ['mobile', 390, 844],
  ['small-mobile', 320, 568],
] as const;

for (const [size, width, height] of sizes) {
  test(`reference pages at ${width} × ${height}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    for (const [name, path, heading] of pages) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(
        heading.replaceAll(' ', '').match(/^(IBUILD|Let’s)/)
          ? new RegExp(heading.replaceAll(' ', '\\s*'))
          : heading,
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, (image) => image.decode()));
      });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
      if (info.project.name === 'chromium') {
        const directory = 'screenshots/' + size;
        await mkdir(directory, { recursive: true });
        await page.screenshot({ path: directory + '/' + name + '.png', fullPage: true });
      }
    }
    expect(errors).toEqual([]);
  });
}

test('navigation, direct links, history, active state and downloads', async ({ page }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary navigation' });
  await expect(nav.locator('[aria-current]')).toHaveCount(0);
  const [resume] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Résumé' }).click(),
  ]);
  expect(resume.suggestedFilename()).toBe('Ritwik_Raj_Resume_FE.pdf');
  await page.getByRole('link', { name: 'View work' }).click();
  await expect(nav.getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#main-content')).toBeFocused();
  await page.getByRole('link', { name: 'CNC Monitoring Dashboard' }).click();
  await expect(page).toHaveURL('/work/cnc-monitoring-dashboard');
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('CNC Monitoring Dashboard.');
  await page.getByRole('link', { name: /next project/i }).click();
  await expect(page).toHaveURL('/work/procure-to-pay');
  await page.goBack();
  await expect(page).toHaveURL('/work/cnc-monitoring-dashboard');
  await page.goForward();
  await expect(page).toHaveURL('/work/procure-to-pay');
  for (const route of ['about', 'experience', 'contact']) {
    await nav.getByRole('link', { name: route }).click();
    await expect(page).toHaveURL('/' + route);
  }
  await page.locator('header').getByRole('link', { name: 'Ritwik Raj.' }).click();
  await expect(page).toHaveURL('/');
  const missing = await page.goto('/work/missing');
  expect(missing?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found.');
});

test('mobile menu opens, closes with Escape, and navigates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(menu).toBeFocused();
  await menu.click();
  await page
    .getByRole('navigation', { name: 'Mobile navigation' })
    .getByRole('link', { name: 'Experience' })
    .click();
  await expect(page).toHaveURL('/experience');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.locator('#main-content')).toBeFocused();
});

test('experience accordion and contact controls', async ({ page }) => {
  await page.goto('/experience');
  const current = page.getByRole('button', { name: /kaar technologies/i });
  const ids = page.getByRole('button', { name: /ids infotech/i });
  await expect(current).toHaveAttribute('aria-expanded', 'true');
  await ids.focus();
  await page.keyboard.press('Enter');
  await expect(ids).toHaveAttribute('aria-expanded', 'true');
  await expect(current).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Space');
  await expect(ids).toHaveAttribute('aria-expanded', 'false');
  await page.goto('/contact');
  await expect(page.getByRole('link', { name: 'rtvkraj16@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:rtvkraj16@gmail.com',
  );
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'href',
    'https://linkedin.com/in/ritwikx',
  );
  await page.getByRole('button', { name: 'Copy email address' }).click();
  await expect(page.getByRole('status')).toHaveText(/Email (copied|selected)/);
  await page.getByRole('link', { name: 'Back to top' }).click();
  await expect(page.locator('#top')).toBeFocused();
});

test('halftone canvas activates on pointer movement and respects reduced motion', async ({
  page,
}) => {
  await page.goto('/');
  const canvas = page.locator('canvas');
  const portrait = page.getByRole('img', { name: /halftone portrait/i });
  await expect(portrait).toBeVisible();
  await expect(canvas).toBeHidden();
  const bounds = await portrait.boundingBox();
  expect(bounds).toBeTruthy();
  if (!bounds) return;
  await expect(async () => {
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await expect(canvas).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toBeHidden();
  await expect(portrait).toBeVisible();
});

test('layouts fit intermediate widths and landscape', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [, path] of pages) {
    await page.goto(path);
    for (const [width, height] of [
      [360, 800],
      [430, 932],
      [600, 960],
      [699, 900],
      [700, 900],
      [820, 1180],
      [900, 430],
      [1024, 768],
      [1280, 720],
      [1536, 864],
      [1920, 1080],
      [2560, 1440],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      });
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth), {
          message: path + ' at ' + width,
        })
        .toBeLessThanOrEqual(width);
    }
  }
});

test('case studies are rendered in the static HTML', async ({ request }) => {
  for (const project of projects) {
    const response = await request.get('/work/' + project.slug);
    expect(response.ok()).toBe(true);
    const html = await response.text();
    expect(html).toContain(project.title);
    expect(html).toContain(project.context);
    expect(html).toContain('<h1');
  }
});
