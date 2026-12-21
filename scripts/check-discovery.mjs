import assert from 'node:assert/strict';
import { chromium, expect } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:4173/math-worksheet/';
const mobile = { width: 390, height: 844 };
const browser = await chromium.launch({ headless: true });
try {
  const reader = await browser.newPage({
    javaScriptEnabled: false,
    viewport: mobile,
  });
  const sitemap = await reader.request.get(base + 'sitemap.xml');
  assert.equal(sitemap.status(), 200);
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1]
  );
  const canonical = urls[0];
  assert.equal(new URL(canonical).pathname, new URL(base).pathname);
  assert.equal(new Set(urls).size, 19);
  const text = await (await reader.request.get(base + 'llms.txt')).text();
  const titles = new Set();
  const linked = new Set();
  const ids = new Set();
  const anchors = new Set();
  for (const url of urls) {
    assert.ok(url.startsWith(canonical));
    const local = url.replace(canonical, base);
    const result = await reader.goto(local);
    assert.equal(result.status(), 200);
    const title = await reader.title();
    assert.ok(title && !titles.has(title));
    titles.add(title);
    await expect(reader.locator('h1')).toHaveCount(1);
    await expect(reader.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      url
    );
    const metadata = JSON.parse(
      await reader.locator('script[type="application/ld+json"]').textContent()
    );
    assert.equal(metadata.url, url);
    assert.equal(
      metadata.description,
      await reader.locator('meta[name="description"]').getAttribute('content')
    );
    if (url !== canonical) {
      assert.ok(text.includes(url));
      assert.ok((await reader.locator('main').innerText()).length > 90);
      if (
        metadata['@type'] === 'LearningResource' &&
        !local.includes('grade-')
      ) {
        await expect(reader.locator('details')).toContainText('答え');
      }
    } else {
      await expect(
        reader.locator('.exams .quick-links:last-child a')
      ).toHaveCount(6);
    }
    const body = await reader.locator('body').evaluate((el) => ({
      ids: Array.from(el.querySelectorAll('[id]'), (e) => e.id),
      hrefs: Array.from(el.querySelectorAll('a'), (e) => e.href),
      width: el.scrollWidth,
    }));
    assert.ok(body.width <= mobile.width, url);
    for (const id of body.ids) ids.add(local + '#' + id);
    for (const href of body.hrefs) {
      if (!href.startsWith(base + 'learn/')) continue;
      const [path, anchor] = href.split('#');
      linked.add(path.replace(base, canonical));
      if (anchor) anchors.add(href);
    }
  }
  assert.deepEqual(linked, new Set(urls.slice(1)));
  for (const href of anchors) assert.ok(ids.has(href), href);
  const page = await browser.newPage({ viewport: mobile });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(10000);
  await page.goto(base);
  await page.locator('.learning-path').waitFor();
  const schools = page.locator('.exams .quick-links:last-child a');
  const box = await schools.last().boundingBox();
  assert.ok(box.y + box.height <= mobile.height);
  await schools.first().click();
  await expect(page.getByLabel('出題の組み合わせ')).toHaveValue('visual');
  await expect(page.locator('[data-problem-number]')).toHaveCount(4);
  await expect(page.locator('#worksheet-preview')).toBeInViewport();
  await page.getByLabel('演習の回').selectOption('7');
  await page.waitForURL(/round=7/);
  await page.goto(base);
  await page
    .getByRole('link', { name: /前回の教材を開く.*開成.*第7回/ })
    .click();
  await expect(page.getByLabel('演習の回')).toHaveValue('7');
  await page.locator('.entry-lessons a').first().click();
  await expect(
    page.locator('.learning-path [role="status"]').first()
  ).toContainText('和差算');
  await page.locator('.quick-links.checks a').nth(4).click();
  await expect(page.locator('[data-problem-number]')).toHaveCount(6);
  await expect(page.locator('#worksheet-preview')).toBeInViewport();
  await page.locator('.quick-links.grades a').nth(3).click();
  await expect(page.locator('#grade-select')).toHaveValue('3');
  await expect(page.locator('#learning-path-panel')).toBeInViewport();
  assert.deepEqual(errors, []);
  console.log(
    urls.length,
    'static pages, metadata, guide links, mobile entry points and resume passed'
  );
} finally {
  await browser.close();
}
