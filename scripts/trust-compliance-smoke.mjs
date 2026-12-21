import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.BASE_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
const pageErrors = [];

page.on('pageerror', error => pageErrors.push(error.message));
await page.route('**/*', route => {
  const url = route.request().url();
  if (/supabase\.co|openai\.com|groq\.com|tavily\.com/i.test(url)) {
    return route.abort('blockedbyclient');
  }
  return route.continue();
});

try {
  const response = await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 30000 });
  if (!response || !response.ok()) throw new Error(`Homepage HTTP status: ${response?.status() ?? 'no response'}`);

  const title = await page.title();
  const headingCount = await page.locator('h1').count();
  if (!title.trim()) throw new Error('Page title is missing.');
  if (headingCount < 1) throw new Error('No primary h1 heading found.');

  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const blocking = axe.violations.filter(item => ['critical', 'serious'].includes(item.impact));
  console.log(JSON.stringify({
    page: base,
    title,
    headingCount,
    axeViolations: axe.violations.map(item => ({
      id: item.id, impact: item.impact, description: item.description,
      help: item.help, nodes: item.nodes.length
    })),
    seriousOrCritical: blocking.length
  }, null, 2));
  if (blocking.length) throw new Error(`Axe found ${blocking.length} serious/critical accessibility violation(s).`);

  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await page.waitForTimeout(100);
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    if (dimensions.document > dimensions.viewport + 1) {
      throw new Error(`Horizontal overflow at ${width}px: document=${dimensions.document}, viewport=${dimensions.viewport}`);
    }
  }

  await page.setViewportSize({ width: 375, height: 812 });
  await page.keyboard.press('Tab');
  const focus = await page.evaluate(() => {
    const el = document.activeElement;
    return el ? { tag: el.tagName, text: (el.textContent || '').trim().slice(0, 80), label: el.getAttribute('aria-label') } : null;
  });
  if (!focus || focus.tag === 'BODY') throw new Error('Keyboard Tab did not move focus to an interactive element.');

  if (pageErrors.length) throw new Error(`Uncaught browser page error(s): ${pageErrors.join(' | ')}`);
  console.log('PASS: homepage smoke, keyboard focus, responsive widths, and serious/critical axe checks.');
} finally {
  await browser.close();
}
