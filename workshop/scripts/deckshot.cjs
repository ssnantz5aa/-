const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('file://' + require('path').resolve(__dirname, '../..') + '/workshop-deck.html?static', { waitUntil: 'networkidle' });
  for (let i = 1; i <= 12; i++) {
    await p.evaluate(k => go(k), i - 1);
    await p.waitForTimeout(600);
    await p.screenshot({ path: process.argv[2] + '/d' + i + '.png' });
  }
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
