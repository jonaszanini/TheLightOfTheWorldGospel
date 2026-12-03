import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const base = process.env.SCREENSHOT_BASE ?? 'http://127.0.0.1:8765';
const outDir = process.env.ARTIFACTS_DIR ?? '/opt/cursor/artifacts';
mkdirSync(outDir, { recursive: true });

const views = [
  { width: 1280, suffix: '1280' },
  { width: 390, suffix: '390' },
];

async function snap(page, name, url, before = null) {
  await page.goto(url, { waitUntil: 'networkidle' });
  if (before) {
    await before(page);
  }
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${outDir}/${name}.png`, fullPage: true });
}

async function login(page, email, password = 'password') {
  await page.goto(`${base}/login`, { waitUntil: 'networkidle' });
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForLoadState('networkidle');
}

async function adminLogin(page) {
  await page.goto(`${base}/admin/login`, { waitUntil: 'networkidle' });
  await page.locator('#email').fill('admin-screenshot@example.com');
  await page.locator('#password').fill('password');
  await page.getByRole('button', { name: /sign in/i }).click();
  await page.waitForLoadState('networkidle');
}

const browser = await chromium.launch();

for (const { width, suffix } of views) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();

  await snap(page, `home-cards-${suffix}`, `${base}/`);
  await snap(page, `printables-index-${suffix}`, `${base}/printables`);
  await snap(page, `printable-show-guest-${suffix}`, `${base}/printables/screenshot-free-pack`);
  await snap(page, `bedtime-teaser-${suffix}`, `${base}/bedtime-audio`);

  const shorts = await context.newPage();
  await shorts.setViewportSize({ width, height: 1200 });
  await shorts.goto(`${base}/episodes`, { waitUntil: 'networkidle' });
  const section = shorts.locator('section:has-text("Quick moments from our channel")');
  if (await section.count()) {
    await section.scrollIntoViewIfNeeded();
    await section.screenshot({ path: `${outDir}/episodes-shorts-grid-${suffix}.png` });
  }
  await shorts.close();

  const memberPage = await context.newPage();
  await memberPage.setViewportSize({ width, height: 1200 });
  await login(memberPage, 'admin-screenshot@example.com');
  await snap(memberPage, `printable-show-member-${suffix}`, `${base}/printables/screenshot-member-pack`);
  await snap(memberPage, `members-bedtime-player-${suffix}`, `${base}/members/bedtime`, async (p) => {
    const timer = p.locator('button').filter({ hasText: 'Sleep timer' });
    if (await timer.count()) {
      await timer.first().click();
    }
  });

  await context.close();
}

const adminContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const adminPage = await adminContext.newPage();
await adminLogin(adminPage);
const printableId = await adminPage.evaluate(async () => {
  const match = document.body.innerHTML.match(/admin\/printables\/(\d+)\/edit/);
  return match?.[1];
}).catch(() => null);

const editId = printableId ?? '1';
await adminPage.goto(`${base}/admin/printables/${editId}/edit`, { waitUntil: 'networkidle' });
await adminPage.waitForTimeout(400);
await adminPage.screenshot({ path: `${outDir}/admin-printable-previews-1280.png`, fullPage: true });

await browser.close();
console.log('screenshots saved to', outDir);