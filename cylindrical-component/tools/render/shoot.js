// Usage: node shoot.js <served-base-url> <outdir>
const { chromium } = require('playwright');
(async () => {
  const [base, out] = process.argv.slice(2);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 2400, height: 1800 } });
  page.on('console', m => console.log('console:', m.text()));
  page.on('pageerror', e => console.log('pageerror:', e.message));
  for (const v of (process.argv[4]||'iso_stud_up,front,iso_flange_up,side_flange_up,stud_end').split(',')) {
    await page.goto(`${base}/render.html?view=${v}`);
    await page.waitForFunction(() => window.__done === true, null, { timeout: 180000 });
    await page.locator('canvas').screenshot({ path: `${out}/render_${v}.png` });
    console.log('ok', v);
  }
  await browser.close();
})();
