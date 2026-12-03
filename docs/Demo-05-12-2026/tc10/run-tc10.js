// TC-10 (QA Plan): network cut for 15 s, 10 runs. Same as Chrome DevTools > Network > Offline (CDP Network.emulateNetworkConditions).
// Usage (server running): npm install, then BASE_URL=http://localhost:3000 npm run tc10   (about 10 minutes)
'use strict';
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const RUNS = Number(process.env.RUNS || 10);
const OFFLINE_S = Number(process.env.OFFLINE_S || 15);
const OUT = path.join(__dirname, 'evidence');
const PW = 'AtestPass123';
const U = 'tc10_user';
fs.mkdirSync(OUT, { recursive: true });
const logFile = path.join(OUT, 'tc10-run.log');
fs.writeFileSync(logFile, '');
const log = (s) => { const l = `[${new Date().toISOString().slice(11, 19)}] ${s}`; fs.appendFileSync(logFile, l + '\n'); console.log(l); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const panel = (p) => p.$eval('.timer-panel', (e) => e.innerText.replace(/\s+/g, ' ')).catch(() => '');
const status = async (p) => ((await panel(p)).match(/Status:\s*([A-Z]+)/) || [])[1];
const seatText = (p) => p.$eval('[data-testid=seat-5]', (e) => e.innerText.replace(/\s+/g, ' ').trim()).catch(() => '');
const banner = (p) => p.evaluate(() => /reconnecting/i.test(document.body.innerText));
const click = async (p, label) => { for (const b of await p.$$('.timer-panel button')) if ((await b.evaluate((e) => e.textContent.trim())) === label) { await b.click(); return; } throw new Error('no button ' + label); };
// Active time shown in the panel as m:ss (first m:ss in the panel text).
const shown = async (p) => { const m = (await panel(p)).match(/(\d+):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };

(async () => {
  const reg = await fetch(`${BASE}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: U, email: `${U}@example.com`, password: PW }) });
  log(`register ${U} -> ${reg.status} (409 or 400 is fine if it already exists)`);
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || (fs.existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome'), headless: true, args: ['--no-sandbox'] });
  log(`TC-10 | ${BASE} | Chrome ${await browser.version()} | ${RUNS} runs | offline ${OFFLINE_S} s`);
  const rows = [];
  for (let run = 1; run <= RUNS; run++) {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    const cdp = await page.createCDPSession();
    await cdp.send('Network.enable');
    const row = { run, date: new Date().toISOString().replace('T', ' ').slice(0, 19), banner: false, offline: OFFLINE_S, reconnect: null, restored: false, expected: null, recovered: null, diff: null, pass: false };
    try {
      await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
      const inputs = await page.$$('form input');
      await inputs[0].type(U);
      await page.type('input[type=password]', PW);
      await Promise.all([page.waitForSelector('.table-grid'), page.click('button[type=submit]')]);
      await sleep(500);
      await page.click('[data-testid=seat-5]'); await sleep(500);
      const seatBefore = await seatText(page);
      await click(page, 'Start'); const tStart = Date.now();
      await sleep(8000);
      // cut the network (existing WebSocket is dropped too)
      await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
      const tOff = Date.now(); log(`run ${run}: offline`);
      await page.evaluate(() => window.dispatchEvent(new Event('offline')));
      let seenBanner = false;
      while (Date.now() - tOff < OFFLINE_S * 1000) { if (await banner(page)) seenBanner = true; await sleep(250); }
      await page.screenshot({ path: path.join(OUT, `run${String(run).padStart(2, '0')}-offline.png`) });
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
      const tOn = Date.now(); log(`run ${run}: online again`);
      row.banner = seenBanner;
      // reconnected = banner gone and timer buttons enabled
      let ok = false;
      while (Date.now() - tOn < 35000) { if (!(await banner(page))) { ok = true; break; } await sleep(100); }
      row.reconnect = ok ? +((Date.now() - tOn) / 1000).toFixed(1) : null;
      await sleep(1500);
      const st = await status(page); const seatAfter = await seatText(page);
      row.restored = ok && st === 'RUNNING' && seatAfter === seatBefore;
      row.expected = Math.round((Date.now() - tStart) / 1000);
      row.recovered = await shown(page);
      row.diff = row.recovered === null ? null : Math.abs(row.recovered - row.expected);
      row.pass = row.banner && ok && row.reconnect < 30 && row.restored && row.diff !== null && row.diff <= 5;
      await page.screenshot({ path: path.join(OUT, `run${String(run).padStart(2, '0')}-after.png`) });
      log(`run ${run}: banner=${row.banner} reconnect=${row.reconnect}s status=${st} seat same=${seatAfter === seatBefore} expected=${row.expected}s shown=${row.recovered}s diff=${row.diff}s -> ${row.pass ? 'PASS' : 'FAIL'}`);
      await click(page, 'Finish').catch(() => {}); await sleep(800);
    } catch (e) { log(`run ${run}: ERROR ${e.message}`); }
    await ctx.close();
    rows.push(row);
  }
  await browser.close();
  const passed = rows.filter((r) => r.pass).length;
  const md = ['| Run | Date and time | Banner shown | Offline (s) | Reconnect (s) | Same seat and status | Expected active time (s) | Shown active time (s) | Difference (s) | Result |', '| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |']
    .concat(rows.map((r) => `| ${r.run} | ${r.date} | ${r.banner ? 'Yes' : 'No'} | ${r.offline} | ${r.reconnect ?? '-'} | ${r.restored ? 'Yes' : 'No'} | ${r.expected ?? '-'} | ${r.recovered ?? '-'} | ${r.diff ?? '-'} | ${r.pass ? 'Pass' : 'Fail'} |`))
    .concat(['', `**Success: ${passed} / ${RUNS} (${Math.round((passed / RUNS) * 100)} %), target at least 90 %.**`]).join('\n');
  fs.writeFileSync(path.join(OUT, 'tc10-results.md'), md + '\n');
  log('\n' + md);
})();
