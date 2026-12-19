// Runs axe on every page, in light and dark, at desktop and phone sizes, with reduced motion.
// Exits non-zero on any violation. Contestant builds inside frames are excluded: they are the study's evidence, not the site.
import {chromium} from 'playwright';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const axe = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
const base = process.env.SITE_URL || 'http://127.0.0.1:4173/';
const browser = await chromium.launch();
let failed = 0;
for (const [width, height] of [[1440, 900], [390, 844]])
  for (const colorScheme of ['light', 'dark'])
    for (const page of ['index.html', 'judge.html', 'results.html', 'numbers.html']) {
      const ctx = await browser.newContext({viewport: {width, height}, colorScheme, reducedMotion: 'reduce', bypassCSP: true});
      const p = await ctx.newPage();
      await p.goto(base + page);
      await p.waitForTimeout(1500);
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await p.waitForTimeout(800);
      await p.addScriptTag({content: axe});
      const v = await p.evaluate(async () => (await axe.run(document, {exclude: [['iframe']], runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice']})).violations
        .map(x => `${x.id} [${x.impact}] x${x.nodes.length}: ${x.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' ; ')}`));
      console.log(`${v.length ? '❌' : '✅'} ${page} ${colorScheme} ${width}px${v.length ? '\n   ' + v.join('\n   ') : ''}`);
      failed += v.length;
      await ctx.close();
    }
// The static table for visitors without JavaScript must match the one the page builds.
const rows = [];
for (const javaScriptEnabled of [false, true]) {
  const ctx = await browser.newContext({javaScriptEnabled});
  const p = await ctx.newPage();
  await p.goto(base + 'results.html');
  if (javaScriptEnabled) await p.waitForSelector('#ten thead button');
  rows.push((await p.locator('#ten tbody tr').allTextContents()).join('\n'));
  await ctx.close();
}
const same = rows[0] !== '' && rows[0] === rows[1];
console.log(`${same ? '✅' : '❌'} results.html static table matches the data`);
if (!same) failed++;
await browser.close();
if (failed) { console.error(`${failed} problem(s)`); process.exit(1); }
