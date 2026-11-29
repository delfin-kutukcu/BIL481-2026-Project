// Runs acceptance test AT-2 (Acceptance Tests and Acceptance Criteria, Section 4.2) in real time
// against a running StudyLoft server and records the evidence in ./evidence.
// Timeline (minutes from Start): 6:00 tab hidden, 8:00 back, 13:00 Pause, 14:00 hidden, 14:30 back, 15:00 Resume, 20:00 Finish.
// Usage (this folder, server running): npm install, then DATABASE_URL=postgres://... BASE_URL=http://localhost:3000 npm run at2  (about 21 minutes)
// Set AT2_SCALE (for example 0.01) only for a dry run of the script; the real run uses 1.
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const puppeteer = require('puppeteer-core');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const SCALE = Number(process.env.AT2_SCALE || 1);
const OUT = path.join(__dirname, process.env.AT2_OUT || 'evidence');
const PSQL = `psql '${process.env.DATABASE_URL}' -P pager=off`;
const PW = 'AtestPass123';
fs.mkdirSync(OUT, { recursive: true });
const logFile = path.join(OUT, 'at2-run.log');
fs.writeFileSync(logFile, '');
let t0 = null;
const clock = () => {
  if (t0 === null) return '--:--';
  const s = (Date.now() - t0) / 1000 / SCALE;
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`;
};
const log = (s = '') => { const line = `[${new Date().toISOString().slice(11, 19)} | ${clock()}] ${s}`; fs.appendFileSync(logFile, line + '\n'); console.log(line); };
const results = [];
const record = (step, criteria, expected, observed, pass, evidence) => { results.push({ step, criteria, expected, observed, pass, evidence }); log(`>>> STEP ${step}: ${pass ? 'PASS' : 'FAIL'} - ${observed}`); };
const sql = (q, plain = false) => execSync(`${PSQL} ${plain ? '-At' : ''} -c "${q.replace(/"/g, '\\"')}"`, { encoding: 'utf8' }).trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (minute) => { const target = t0 + minute * 60000 * SCALE; const ms = target - Date.now(); if (ms > 0) await sleep(ms); };

(async () => {
  const commit = execSync(`git -C '${__dirname}' rev-parse --short HEAD`, { encoding: 'utf8' }).trim();
  sql("DELETE FROM users WHERE username IN ('atest_timer','atest_observer')");
  for (const u of ['atest_timer', 'atest_observer']) {
    const r = await fetch(`${BASE}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: u, email: `${u}@example.com`, password: PW }) });
    log(`POST /api/auth/register ${u} -> ${r.status}`);
  }
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH || (fs.existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome'), headless: true, args: ['--no-sandbox'] });
  log(`AT-2 run | commit ${commit} | ${BASE} | Chrome ${await browser.version()} | scale ${SCALE}`);
  const frames = [];
  const errors = [];
  const open = async (u, recordFrames) => {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 1280, height: 900 });
    page.on('pageerror', (e) => errors.push(`${u}: ${e.message}`));
    if (recordFrames) {
      // Same data as the WebSocket frames in the DevTools Network tab (precondition of AT-2).
      const cdp = await page.createCDPSession();
      await cdp.send('Network.enable');
      cdp.on('Network.webSocketFrameSent', (e) => frames.push({ at: clock(), data: e.response.payloadData }));
    }
    await page.goto(BASE + '/', { waitUntil: 'networkidle0' });
    const inputs = await page.$$('form input');
    await inputs[0].type(u);
    await page.type('input[type=password]', PW);
    await Promise.all([page.waitForSelector('.table-grid'), page.click('button[type=submit]')]);
    await sleep(500);
    page.ctx = ctx;
    return page;
  };
  const O = await open('atest_observer', false);
  await O.click('[data-testid=seat-9]'); await sleep(400);
  const T = await open('atest_timer', true);
  const other = await T.ctx.newPage(); await other.goto('about:blank');
  await T.bringToFront();
  const shot = async (page, name) => { await page.screenshot({ path: path.join(OUT, name) }); return name; };
  const buttons = (page) => page.$$eval('.timer-panel button', (bs) => bs.map((b) => b.textContent.trim()));
  const timerStatus = (page) => page.$eval('.timer-panel', (e) => (e.innerText.match(/Status:\s*([A-Z]+)/) || [])[1]);
  const click = async (page, label) => { for (const b of await page.$$('.timer-panel button')) if ((await b.evaluate((e) => e.textContent.trim())) === label) { await b.click(); return; } throw new Error('no button ' + label); };
  const seatOf = (page, seatId) => page.$eval(`[data-testid=seat-${seatId}]`, (e) => e.innerText.replace(/\s+/g, ' ').trim()).catch(() => '(none)');
  // Time until O shows the expected text on T's seat (AC-2.4 asks for 1 s).
  const waitO = async (text) => { const s = Date.now(); while (Date.now() - s < 5000) { if ((await seatOf(O, 10)).includes(text)) return Date.now() - s; await sleep(20); } return null; };
  const T_SEAT = 10;

  try {
    // Step 1
    await click(T, 'Start'); await sleep(500);
    const notice1 = await T.$eval('.timer-panel', (e) => e.innerText.replace(/\s+/g, ' '));
    const st1 = await timerStatus(T);
    record(1, 'AC-2.1', 'The timer cannot be started (or T is asked to take a seat first)', `status ${st1}; message "${(notice1.match(/Please take a seat[^.]*\./) || ['(none)'])[0]}"`, st1 === 'IDLE' && /take a seat/i.test(notice1), await shot(T, 'at2-step01-not-seated.png'));

    // Step 2
    await T.click(`[data-testid=seat-${T_SEAT}]`); await sleep(500);
    const b2 = await buttons(T); const o2 = await seatOf(O, T_SEAT);
    record(2, 'AC-2.2', 'Idle, only Start; O sees T AVAILABLE', `status ${await timerStatus(T)}, buttons [${b2}]; O sees "${o2}"`, (await timerStatus(T)) === 'IDLE' && b2.join() === 'Start' && o2.includes('AVAILABLE'), await shot(T, 'at2-step02-seated-idle.png'));

    // Step 3
    await click(T, 'Start'); t0 = Date.now(); log('Start pressed, stopwatch 0:00');
    await sleep(800);
    const b3 = await buttons(T); const o3 = await seatOf(O, T_SEAT);
    record(3, 'AC-2.2', 'Running, only Pause and Finish; O sees STUDYING', `status ${await timerStatus(T)}, buttons [${b3}]; O sees "${o3}"`, (await timerStatus(T)) === 'RUNNING' && b3.join() === 'Pause,Finish' && o3.includes('STUDYING'), await shot(O, 'at2-step03-observer-studying.png'));

    // Step 4
    await until(6); await other.bringToFront(); log('6:00 T switched to another tab');
    const lat4 = await waitO('IDLE (PAUSED)');
    const vis4 = await T.evaluate(() => document.visibilityState);
    record(4, 'AC-2.4', 'Within 1 s, O sees T IDLE (PAUSED)', `T tab ${vis4}; O shows IDLE (PAUSED) after ${lat4} ms`, lat4 !== null && lat4 <= 1000, await shot(O, 'at2-step04-observer-auto-paused.png'));

    // Step 5
    await until(8); await T.bringToFront(); log('8:00 T returned to the StudyLoft tab');
    const lat5 = await waitO('STUDYING'); await sleep(300);
    const st5 = await timerStatus(T);
    record(5, 'AC-2.5', 'Running again without a click; O sees STUDYING', `T status ${st5} (no click); O shows STUDYING after ${lat5} ms`, st5 === 'RUNNING' && lat5 !== null && lat5 <= 1000, await shot(T, 'at2-step05-running-again.png'));

    // Step 6
    await until(13); await click(T, 'Pause'); log('13:00 Pause pressed');
    const lat6 = await waitO('IDLE (PAUSED)'); await sleep(300);
    const b6 = await buttons(T);
    record(6, 'AC-2.2, AC-2.3', 'Paused, only Resume and Finish; O sees IDLE (PAUSED)', `status ${await timerStatus(T)}, buttons [${b6}]; O shows IDLE (PAUSED) after ${lat6} ms`, (await timerStatus(T)) === 'PAUSED' && b6.join() === 'Resume,Finish' && lat6 !== null, await shot(T, 'at2-step06-paused.png'));

    // Step 7
    await until(14); await other.bringToFront(); log('14:00 T switched to another tab');
    await until(14.5); await T.bringToFront(); log('14:30 T returned'); await sleep(1500);
    const st7 = await timerStatus(T); const o7 = await seatOf(O, T_SEAT);
    record(7, 'AC-2.6', 'Still Paused; does not continue on its own', `status ${st7}; O sees "${o7}"`, st7 === 'PAUSED' && o7.includes('IDLE (PAUSED)'), await shot(T, 'at2-step07-still-paused.png'));

    // Step 8
    await until(15); await click(T, 'Resume'); log('15:00 Resume pressed');
    const lat8 = await waitO('STUDYING');
    record(8, 'AC-2.2', 'Running; O sees STUDYING', `status ${await timerStatus(T)}; O shows STUDYING after ${lat8} ms`, (await timerStatus(T)) === 'RUNNING' && lat8 !== null, await shot(O, 'at2-step08-observer-studying.png'));

    // Step 9
    await until(20); await click(T, 'Finish'); log('20:00 Finish pressed');
    await T.waitForFunction(() => /Session finished/.test(document.querySelector('.timer-panel').innerText), { timeout: 5000 });
    await sleep(800);
    const result = await T.$eval('.timer-panel .notice', (e) => e.innerText.replace(/\s+/g, ' ').trim());
    const o9 = await seatOf(O, T_SEAT);
    const shot9 = await shot(T, 'at2-step09-result.png'); await shot(O, 'at2-step09-observer-seat-empty.png');
    const m = result.match(/Active time:\s*(\d+):(\d+)/); const activeMin = m ? Number(m[1]) + Number(m[2]) / 60 : null;
    record(9, 'AC-2.8', 'Active time 16 min, +80 points; T\'s seat is empty on O\'s screen', `"${result}"; O seat ${T_SEAT}: "${o9}"`, m && Math.floor(activeMin) === 16 && /\+80 pts/.test(result) && !o9.includes('atest_timer'), shot9 + ', at2-step09-observer-seat-empty.png');

    // Step 10
    const timerFrames = frames.filter((f) => /timer:/.test(f.data));
    fs.writeFileSync(path.join(OUT, 'at2-ws-frames-sent.txt'), timerFrames.map((f) => `${f.at}  ${f.data}`).join('\n') + '\n');
    timerFrames.forEach((f) => log(`  sent ${f.at}  ${f.data}`));
    const leak = timerFrames.filter((f) => /duration|active|points|elapsed|seconds|pausedCount/i.test(f.data));
    const kinds = ['timer:start', 'timer:autoPause', 'timer:resume', 'timer:pause', 'timer:finish'].filter((k) => timerFrames.some((f) => f.data.includes(`"${k}"`)));
    record(10, 'AC-2.9', 'No frame contains a duration, an active time, or points', `${timerFrames.length} timer frames (${kinds.join(', ')}); frames with a duration or points: ${leak.length}`, timerFrames.length > 0 && leak.length === 0, 'at2-ws-frames-sent.txt');

    // Step 11
    log('$ psql: B.3 session query for atest_timer');
    const q = "SELECT s.session_id, s.active_duration_sec, s.paused_count, s.points_earned, s.finished_at FROM study_sessions s JOIN users u ON u.user_id = s.user_id WHERE u.username = 'atest_timer' ORDER BY s.session_id;";
    const out11 = sql(q); log(out11);
    const row = sql("SELECT s.active_duration_sec||'|'||s.paused_count||'|'||s.points_earned FROM study_sessions s JOIN users u ON u.user_id = s.user_id WHERE u.username = 'atest_timer'", true).split('\n');
    const [dur, pc, pts] = row[0].split('|').map(Number);
    const bal = sql("SELECT points||'/'||lifetime_points FROM users WHERE username='atest_timer'", true);
    record(11, 'AC-2.3, AC-2.7, AC-2.8', 'One row: active time ~960 s (stopwatch ± 2 s), paused_count 1, points 80', `${row.length} row: active_duration_sec ${dur}, paused_count ${pc}, points_earned ${pts}; user balance ${bal}`, row.length === 1 && Math.abs(dur - 960 * SCALE) <= 2 + 960 * SCALE * 0.002 && pc === 1 && pts === 80, 'at2-run.log');
  } catch (e) {
    log('ERROR ' + e.stack);
  } finally {
    await browser.close();
  }
  log(`console errors: ${errors.length ? errors.join(' | ') : 'none'}`);
  log(`RESULT (steps 1-11): ${results.filter((r) => r.pass).length}/${results.length} passed`);
  fs.writeFileSync(path.join(OUT, 'at2-results.json'), JSON.stringify({ commit, scale: SCALE, results }, null, 2));
})();
