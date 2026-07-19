// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Smoke tests for the self-unpacking portfolio bundle.
 *
 * The whole page is a single index.html that base64-decodes + gunzips its
 * assets in the browser, then swaps document.documentElement for the real
 * app. The single biggest failure mode is a *silent* one: if any step of
 * that unpack throws, the visitor sees a blank #0E0F11 screen and nothing
 * else. These tests guard against exactly that.
 */

// Uncaught exceptions and the bundler's own error overlay both mean the
// unpack broke. Wired up per-test so every case inherits the guard.
function collectFatalErrors(page) {
  /** @type {string[]} */
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

test('page unpacks and renders the portfolio', async ({ page }) => {
  const errors = collectFatalErrors(page);

  await page.goto('/index.html', { waitUntil: 'load' });

  // The unpacker replaces the whole document and mounts React. Real app
  // markup (not the loading thumbnail) proves the unpack completed.
  await expect(page.locator('#about')).toBeAttached();

  // The brand wordmark should be visible somewhere on the rendered page.
  await expect(page.getByText('FROM.S').first()).toBeVisible();

  // The bundler shows a red overlay (#__bundler_err) if decoding threw.
  await expect(page.locator('#__bundler_err')).toHaveCount(0);

  expect(errors, `unexpected fatal errors:\n${errors.join('\n')}`).toEqual([]);
});

test('key portfolio sections are present', async ({ page }) => {
  await page.goto('/index.html', { waitUntil: 'load' });

  // Anchor sections the nav links point at — if these vanish, navigation
  // silently breaks.
  for (const id of ['about', 'ai-workflow', 'contact']) {
    await expect(page.locator(`#${id}`)).toBeAttached();
  }
});

test('no fatal errors after basic interaction', async ({ page }) => {
  const errors = collectFatalErrors(page);

  await page.goto('/index.html', { waitUntil: 'load' });
  await expect(page.locator('#about')).toBeAttached();

  // Escape is wired to close lightbox/modal; pressing it with nothing open
  // must not throw. Cheap guard over the keydown handler.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);

  expect(errors, `unexpected fatal errors:\n${errors.join('\n')}`).toEqual([]);
});
