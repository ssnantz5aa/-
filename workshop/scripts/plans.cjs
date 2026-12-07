const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light' });
  await p.goto('file://' + require('path').resolve(__dirname, '../..') + '/workshop-deck.html?static', { waitUntil: 'networkidle' });
  for (const [i, sel, out] of [[5, '#hall', 'hall-seats.png'], [6, '#plan1 .plan', 'room1-plan.png'], [7, '#plan2 .plan', 'room2-plan.png']]) {
    await p.evaluate(k => go(k), i); await p.waitForTimeout(600);
    await p.locator(sel).screenshot({ path: require('path').resolve(__dirname, '../../img') + '/' + out });
  }
  await b.close();
})();
