const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1060, height: 1400 } });
  await p.goto('file://' + require('path').resolve(__dirname, '../..') + '/yohan-briefing.html', { waitUntil: 'networkidle' });
  await p.emulateMedia({ media: 'screen', colorScheme: 'light' });
  await p.addStyleTag({ content: `
    body { padding-block: 0 !important; background: #fff !important; }
    main > section:nth-of-type(2), main > section:nth-of-type(3), main > section:nth-of-type(6) { break-before: page; } .lay, main > section:nth-of-type(5) { break-inside: avoid; } .lay + .lay { break-before: page; }
    .box, tr, .list li, .facts, .tbl-wrap thead { break-inside: avoid; }
    h2 { break-after: avoid; }
    .rosters { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; align-items: stretch; }
  `});
  await p.evaluate(() => document.fonts.ready);
  await p.pdf({ path: process.argv[2], format: 'A4', printBackground: true, scale: 0.7, margin: { top: '12mm', bottom: '12mm', left: '10mm', right: '10mm' } });
  await b.close();
})();
