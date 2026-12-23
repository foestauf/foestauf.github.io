import { test as base, expect, type Page } from '@playwright/test';

// Every test also fails on uncaught exceptions or console errors
const test = base.extend<{ failOnErrors: void }>({
  failOnErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const icon = (page: Page, title: string) =>
  page.getByRole('button', { name: `${title} — press Enter to open` });

const appWindow = (page: Page, title: string) =>
  page.locator('.win95-window-frame', {
    has: page.locator('.window-title-bar', { hasText: title }),
  });

async function openDesktop(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('booted', '1'));
  await page.goto('/');
}

test('boot screen can be skipped to reach the desktop', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Award Modular BIOS')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(icon(page, 'About')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start menu' })).toBeVisible();
});

test('every desktop icon opens a window with content', async ({ page }) => {
  await openDesktop(page);
  const apps = [
    { title: 'About', content: 'Currently Working On:' },
    { title: 'Projects', content: 'Whale Street' },
    { title: 'Resume.txt', content: 'EXPERIENCE' },
    { title: 'Terminal', content: 'Type "help" for available commands.' },
    { title: 'Trash', content: 'abandoned object(s)' },
  ];
  await expect(page.getByRole('button', { name: 'press Enter to open' })).toHaveCount(apps.length);

  for (const { title, content } of apps) {
    await icon(page, title).dblclick();
    const win = appWindow(page, title);
    await expect(win.getByText(content)).toBeVisible();
    await win.getByRole('button', { name: 'Close' }).click();
    await expect(win).toHaveCount(0);
  }
});

test('a window can be dragged, maximized, restored and closed', async ({ page }) => {
  await openDesktop(page);
  await icon(page, 'About').dblclick();
  const win = appWindow(page, 'About');
  const start = (await win.boundingBox())!;

  await page.mouse.move(start.x + 100, start.y + 10);
  await page.mouse.down();
  await page.mouse.move(start.x + 220, start.y + 90, { steps: 5 });
  await page.mouse.up();
  const dragged = { ...start, x: start.x + 120, y: start.y + 80 };
  await expect.poll(() => win.boundingBox()).toEqual(dragged);

  await win.getByRole('button', { name: 'Maximize' }).click();
  await expect
    .poll(() => win.boundingBox())
    .toMatchObject({ x: 0, y: 0, width: page.viewportSize()!.width });

  await win.getByRole('button', { name: 'Restore' }).click();
  await expect.poll(() => win.boundingBox()).toEqual(dragged);

  await win.getByRole('button', { name: 'Close' }).click();
  await expect(win).toHaveCount(0);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 740 }, isMobile: true, hasTouch: true });

  test('shows the mobile page and jumps between sections', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Rob McKee' })).toBeInViewport();

    const nav = page.getByRole('navigation', { name: 'Sections' });
    for (const [button, heading] of [
      ['Resume', 'Resume.txt'],
      ['Projects', 'Projects'],
      ['About', 'About'],
    ]) {
      await nav.getByRole('button', { name: button }).tap();
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeInViewport();
    }
  });

  test('the desktop override survives a resize', async ({ page }) => {
    await openDesktop(page);
    await page.getByRole('button', { name: 'Sod it, show me anyway' }).tap();
    await expect(icon(page, 'About')).toBeVisible();

    // Cross the breakpoint in both directions
    await page.setViewportSize({ width: 1024, height: 740 });
    await page.setViewportSize({ width: 375, height: 740 });
    await expect(icon(page, 'About')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Sections' })).toHaveCount(0);
  });
});

test.describe('on a phone in landscape', () => {
  test.use({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });

  test('shows the mobile page', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('navigation', { name: 'Sections' })).toBeInViewport();
    await expect(page.getByRole('heading', { name: 'Rob McKee' })).toBeInViewport();
  });
});
