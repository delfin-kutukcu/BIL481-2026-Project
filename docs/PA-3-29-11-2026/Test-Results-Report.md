# Test Results Report

**BIL 481 Software Engineering - Project Assignment 3 (Fall 2026)**  
**Group:** DİNÇ  
**Version 1.0 · 29/11/2026**
## Contributors
- Çınar Aktaş (QA lead, report integration, analysis)
- Delfin Kütükcü
- Işıkalp Karakaş
- Nadide Zeynep Dedeoğlu
- Nildeniz Efe

## Table of Contents
1. [Task Matrix (Contribution Table)](#task-matrix-contribution-table)
2. [Change Record](#change-record)
3. [1. Introduction](#1-introduction)
4. [2. Test Environment](#2-test-environment)
5. [3. Summary of Results](#3-summary-of-results)
6. [4. Detailed Results](#4-detailed-results)
7. [5. Timing Results](#5-timing-results)
8. [6. Issues Found](#6-issues-found)
9. [7. Analysis](#7-analysis)
10. [8. Logs and Outputs](#8-logs-and-outputs)

## Task Matrix (Contribution Table)

| Document Section | Responsible Team Member(s) | Contribution |
| :--- | :--- | :--- |
| 1. Introduction, 2. Test Environment | Çınar Aktaş | Purpose, scope, test environment and tested commit |
| 3. Summary of Results | Çınar Aktaş | Pass/Fail summary of the four acceptance tests |
| 4.1 AT-1 Interact in Library | Işıkalp Karakaş | Ran AT-1 in place of Delfin Kütükçü (away on the test day): step results, timing samples, evidence |
| 4.2 AT-2 Manage Study Timer | Nildeniz Efe, Nadide Zeynep Dedeoğlu | Nildeniz Efe ran the 12 steps of AT-2 in real time (step results, lap times, WebSocket frames, SQL, evidence); Nadide Zeynep Dedeoğlu ran an earlier manual session and fixed SCR-I1 (PR #21) |
| 4.3 AT-3 Buy Items in Virtual Store | Nildeniz Efe | Step results, evidence (screenshots, browser check), issues of AT-3; screenshots of AT-1, AT-2, AT-4 key steps |
| 2. Test Environment (table per test), 8. Logs and Outputs (file references, `npm test`, deployment log) | Nildeniz Efe | Filled in from the test sections and the evidence files |
| 4.4 AT-4 Calculate Points & Unlock Tiers | Işıkalp Karakaş | Step results, evidence, issues of AT-4 |
| 5. Timing Results | Işıkalp Karakaş, Nadide Zeynep Dedeoğlu | Timing samples (AT-1) and active times (AT-4) by Işıkalp Karakaş; lap times (AT-2) by Nadide Zeynep Dedeoğlu |
| 6. Issues Found | Çınar Aktaş | Collected issues with cause and proposed solution |
| 7. Analysis | Çınar Aktaş | Overall analysis as QA lead |
| 8. Logs and Outputs | Çınar Aktaş | `npm test` output, server log, SQL outputs |

## Change Record

| Version | Date | Updated Section | Description of Changes | Updated By |
| :--- | :--- | :--- | :--- | :--- |
| 0.1 | 29/11/2026 | Initial Document | Report structure with the steps of AT-1 to AT-4 from the Acceptance Tests and Criteria document | Çınar Aktaş |
| 0.2 | 29/11/2026 | 3 (AT-4 row), 4.4, 5 (AT-4 rows), 6 (I-AT4-1), 8 (AT-4 files) | Results of the AT-4 run on commit `6a634ad`, with evidence, active times, the issue found, and the AT-4 logs | Işıkalp Karakaş |
| 0.3 | 29/11/2026 | 3 (AT-3 row), 4.3, 6 (AT3-I2, AT3-I3, SCR-I1), 8 (AT-3 and screenshot files) | Results of the AT-3 run on commit `a229f05`, with evidence and the issues found | Nildeniz Efe |
| 0.4 | 29/11/2026 | 2, 8 | Test environment of each test; Section 8 points to the existing evidence files, `npm test` output and deployment log added | Nildeniz Efe |
| 0.5 | 29/11/2026 | Task Matrix (4.1, 5), 2 (AT-1 row), 3 (AT-1 row), 4.1, 5 (AT-1 samples), 8 (AT-1 files) | Results of the AT-1 run on commit `4234cf8`, with the ten timing samples and evidence; AT-1 run by Işıkalp Karakaş in place of Delfin Kütükçü | Işıkalp Karakaş |
| 0.6 | 29/11/2026 | First page (version), 2 (AT-4 retest row), 3 (AT-4 row), 4.4 (retest of step 2, note R-1), 5 (AT-4 retest row), 6 (I-AT4-1), 8 (AT-4 retest files) | Retest of AT-4 step 2 on commit `7c25e4f` after the fix of I-AT4-1 (PR #22); the version on the first page now matches this table | Işıkalp Karakaş |
| 0.7 | 29/11/2026 | First page (version), Task Matrix (4.2), 2 (AT-2, `npm test`), 3 (AT-2 row), 4.2, 5 (AT-2 laps), 6 (SCR-I1 fixed), 8 (AT-2 files, `npm test`) | Results of the real-time AT-2 run on commit `da69d63`; run by Nildeniz Efe in place of Nadide Zeynep Dedeoğlu | Nildeniz Efe |
| 0.8 | 29/11/2026 | First page (version), 7 | Analysis written: overall result, what works, open issues, demo risks, and the P5 plan | Çınar Aktaş |
| 1.0 | 29/11/2026 | First page (version), 7 | Final version for PA3: template sentence of Section 7 removed, AT-1 latency range in the analysis matches Section 5; instructions of the report template and the empty example row of Section 6 removed; Section 1 states that local builds were tested | Çınar Aktaş, Nildeniz Efe |

---

## 1. Introduction

This report gives the results of the four acceptance tests AT-1 to AT-4 defined in [Acceptance-Tests-and-Criteria.md](Acceptance-Tests-and-Criteria.md). The tests were run on local builds of the `main` branch, as described in the Deployment Plan (Section 2 gives the commit and machine of each test). For each test, every step is recorded as Pass or Fail with its evidence. A step that does not work is reported as Fail, with its cause and a plan to fix it; failed steps are not hidden.

## 2. Test Environment

The four tests were run by different testers on local builds of `main` (Deployment Plan, Section 2). Each test section gives the details; the common settings are:

| Item | Value |
| :--- | :--- |
| Code | `main`; the tested commit of each test is in the table below |
| Server | Node.js, started with `npm start` or `npm run dev` (see [Deployment Plan](Deployment-Plan.md), Section 2.3) |
| Database | PostgreSQL, created with `npm run db:init` and `npm run db:seed` (8 store items), or `npm run db:reset` |
| Browser | Google Chrome, desktop window of at least 1280 px |
| Unit and integration tests | `npm test` in `server/` and `client/` (output in Section 8) |

Figure: UML deployment diagram of the test environment.

<img src="../Demo-05-12-2026/diagrams/deployment_PA3.png" alt="UML deployment diagram" width="800">

| Test | Tested commit | Date | Machine and versions | Client |
| :--- | :--- | :--- | :--- | :--- |
| AT-1 | `4234cf8` | 29/11/2026, about 18:20 to 19:06 | macOS, Chrome (normal, incognito, and guest window) | Vite (`npm run dev`) |
| AT-2 | `da69d63` | 29/11/2026, 20:37 to 20:58 | Linux x86_64, Node.js 22, PostgreSQL 16, Chrome 153 (two profiles) | built, served by the server at `http://localhost:3000` |
| AT-3 | `a229f05` (repeated on `e791e67`) | 29/11/2026 | Linux x86_64, Node.js 22, PostgreSQL 16, Chrome 153 | built, served by the server at `http://localhost:3000` |
| AT-4 | `6a634ad` (server built from `6ecc22d`, same `server/` code) | 29/11/2026, 16:05 to 17:30 | macOS, Chrome, DBeaver for SQL | Vite (`npm run dev`) |
| AT-4 retest (step 2) | `7c25e4f` (after PR #22) | 29/11/2026, about 19:42 to 20:02 | macOS, Chrome, DBeaver for SQL | Vite (`npm run dev`) |
| `npm test` | `da69d63` | 29/11/2026 | Linux x86_64, Node.js 22, PostgreSQL 16 | 192 server tests and 20 client tests passed (Section 8) |

## 3. Summary of Results

| Test | Scenario | Tester | Steps passed | Result | Issues |
| :--- | :--- | :--- | :--- | :--- | :--- |
| AT-1 | Interact in Library | Işıkalp Karakaş (in place of Delfin Kütükçü) | 15 / 15 | Pass | none (timing notes T-1, T-2) |
| AT-2 | Manage Study Timer | Nildeniz Efe (in place of Nadide Zeynep Dedeoğlu) | 12 / 12 | Pass | none |
| AT-3 | Buy Items in Virtual Store | Nildeniz Efe | 10 / 10 | Pass | AT3-I2, AT3-I3 (minor, not failures) |
| AT-4 | Calculate Points & Unlock Tiers | Işıkalp Karakaş | 6 / 7 in the first run; 7 / 7 after the retest of step 2 | Fail in the first run (only step 2: missing note); Pass after the retest | I-AT4-1 (fixed in PR #22) |

A test is Pass only if all of its steps pass.

## 4. Detailed Results

The full steps, test data, and SQL checks of each test are in the Acceptance Tests document (Section 4 and Appendix B).


### 4.1 AT-1: Interact in Library

**Tester:** Işıkalp Karakaş (in place of Delfin Kütükçü, who was away on the test day) · **Code owners:** Delfin Kütükçü (`LibraryRoom`, library socket events), Işıkalp Karakaş (library screen `SeatGrid`, `useLibraryRoom`), Çınar Aktaş (chat server `chatHandlers.ts`), Nildeniz Efe (chat panel), Nadide Zeynep Dedeoğlu (study timer) · **Date:** 29/11/2026, about 18:20 to 19:06 · **Result:** Pass, 15 of 15 steps passed

**How the test was run.** System test (acceptance level, validation) on a local build of commit `4234cf8` of `main` on one Mac: the server was started with `npm run dev`, the client with `npm run dev` (Vite), and the three users used three Chrome windows with separate storage: A a normal window, B an incognito window, C a guest window. DevTools was open on the Network tab (filter *Socket*) before the users logged in. The accounts `atest_reader_a`, `atest_reader_b`, and `atest_reader_c` were registered through the application before step 1. The timing samples were read from the *Messages* list of each window's WebSocket connection (Section 5, `evidence/ws-at1-*.jpg`).

| Step | Expected result (short) | Observed result | Pass / Fail | Evidence | Issue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | The library cannot be joined (for example, the login page is shown) | In C's window, not logged in, `localhost:5173/#/library` showed the login page; C's DevTools showed no WebSocket connection | Pass | `evidence/at1-step01-no-login.jpg` | |
| 2 | Each client shows six tables with four seats each | All three windows show "Ground-floor library" with six tables of four seats; all 24 seats empty in every window | Pass | `evidence/at1-step02-grid.jpg` | |
| 3 | A's avatar appears on that seat with the status AVAILABLE on all three clients, and the seat is occupied | A took seat 1 at Table 1: A sees "You, AVAILABLE"; B and C see atest_reader_a, AVAILABLE on the same seat. Sample 1: 2 ms | Pass | `evidence/at1-step03-a-seated.jpg` | |
| 4 | B's avatar appears there with AVAILABLE on all clients; A and B see each other at adjacent tables | B took seat 5 at Table 2: all three windows show B, AVAILABLE, next to A's table. Sample 2: 1 ms | Pass | `evidence/at1-step04-b-seated.jpg` | |
| 5 | C cannot take it: the seat cannot be selected, or C is told that it is not available | C clicked A's seat: nothing happened (an occupied seat is not a button); A stayed on the seat and the views of A and B did not change | Pass | `evidence/at1-step05-occupied-seat.jpg` | |
| 6 | C's avatar appears with AVAILABLE on all clients | C took seat 6 at Table 2: all three windows show C, AVAILABLE. Repeated at 19:05 with C's DevTools open (note T-2). Sample 3: see note T-1 | Pass | `evidence/at1-step06-c-seated.jpg`, `evidence/at1-step06-repeat-c-seated.jpg` | |
| 7 | A's status changes to STUDYING on B and C | A's timer RUNNING; B and C show A as STUDYING. Sample 4: 2 ms | Pass | `evidence/at1-step07-a-studying.jpg` | |
| 8 | A's status changes to IDLE (PAUSED) on B and C | A's timer PAUSED (00:37); B and C show A as IDLE (PAUSED). Sample 5: 2 ms | Pass | `evidence/at1-step08-a-paused.jpg` | |
| 9 | Both appear as chat bubbles above A's avatar on B and C | "Hello from A" and 👍 reached B and C (`chat:new` frames) and were shown above A's avatar one after the other: the emoji bubble replaced the text bubble 1.4 s later (one bubble per avatar, as in the wireframe). Both are in the chat list. Samples 6 and 7: 3 ms and 2 ms | Pass | `evidence/at1-step09-chat-bubbles.jpg`, `evidence/ws-at1-B-1.jpg` | |
| 10 | It appears above B's avatar on A and C | B's message of exactly 140 characters appeared above B's avatar on A and C (the bubble shows three lines and "…"; the full text is in the chat list). Sample 8: 1 ms | Pass | `evidence/at1-step10-140-characters.jpg` | |
| 11 | The message is not sent: the input stops at 140 characters, or an error is shown | The pasted 141 characters stopped at 140 in the input field (counter "140 / 140"); the message was not sent, and A's frames contain no second message from B | Pass | `evidence/at1-step11-141-characters.jpg`, `evidence/ws-at1-A-2.jpg` | |
| 12 | A and B see the text exactly as typed; no dialog opens and no script runs | A and B show `<script>alert('xss')</script>` as plain text above C's avatar and in the chat list; no dialog opened. Repeated at 19:05 (note T-2). Sample 9: see note T-1 | Pass | `evidence/at1-step12-script-as-text.jpg`, `evidence/at1-step12-repeat-script.jpg` | |
| 13 | No voice or video controls exist, and the browser never asks for microphone or camera access | The chat panel has only a text field, a Send button, and five emoji buttons, with the line "No voice or video controls."; no microphone or camera prompt appeared during the test | Pass | `evidence/at1-step13-no-voice-video.jpg` | |
| 14 | C's seat becomes empty and C's avatar disappears on A and B | C opened the store: C's seat is empty and C's avatar is gone on A and B. Repeated at 19:06 (note T-2). Sample 10: see note T-1 | Pass | `evidence/at1-step14-c-left.jpg`, `evidence/at1-step14-repeat-c-left.jpg` | |
| 15 | Every sample is 200 ms or less | The seven samples between A and B took 1 to 3 ms. For the three samples sent by C, C's own clock gives 20 ms (sample 3) and 6 ms (sample 9), and A and B received the update of sample 10 within 3 ms of each other (note T-1). All values are far below 200 ms | Pass | Section 5, `evidence/ws-at1-*.jpg`, `evidence/timing-at1.txt` | |

**Notes**
- **T-1 (timing method):** the Acceptance Tests document assumes that all three windows use one clock. Windows A and B do: sample 1 (A to B, 2 ms) and sample 2 (B to A, 1 ms) are both small and positive, so their clocks differ by less than 2 ms. The guest window C does not: its frame times are 12 to 17 ms later than A's for the same moment, so the differences "A received minus C sent" are negative (−16, −17, −12 ms) and cannot be used. For samples 3 and 9 the latency was therefore measured on C's own clock, from C's sent frame to the server's broadcast that C received back (20 ms and 6 ms); this includes the way back and is an upper bound for the delivery to A and B. For sample 10, C left the room and receives no update; A and B received it at 19:06:03.076 and 19:06:03.079. Using three Chrome profiles instead of a guest window may avoid the offset in a repeated run.
- **T-2 (repetition of steps 6, 12, and 14):** C's DevTools was closed during the first run, so C's sent frames of steps 6, 12, and 14 were not recorded. After C's DevTools was reopened and C's page reloaded (A and B were not reloaded), C repeated the three steps at 19:05 to 19:06 with the same visible results; samples 3, 9, and 10 come from this repetition. An earlier repetition at 18:58 to 19:00 was made before C's new connection was recorded and is not used.
- **Tester actions:** in step 9, A sent "Hello from A" and 👍 a second time (18:51:34 and 18:51:55); the samples use the first pair. A's timer was left paused after step 8, as in the test plan.
- **Independence:** the tester wrote the library screen used in steps 2 to 9 and 14; the room logic, the chat, and the timer were written by other members.

### 4.2 AT-2: Manage Study Timer

**Tester:** Nildeniz Efe (in place of Nadide Zeynep Dedeoğlu, who wrote the timer) · **Code owner:** Nadide Zeynep Dedeoğlu · **Date:** 29/11/2026, 20:37 to 20:58 · **Result:** Pass, 12 of 12 steps passed

| Step | Expected result (short) | Observed result | Pass / Fail | Evidence | Issue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | The timer cannot be started (Start is not available, or T is asked to take a seat first) | Start pressed without a seat: the timer stays Idle and shows "Please take a seat in the library first." | Pass | `test-results/at2-run/evidence/at2-step01-not-seated.png` | |
| 2 | The timer is Idle and offers only Start | Idle, only Start; O sees T as AVAILABLE; the message of step 1 is gone (SCR-I1 fixed) | Pass | `test-results/at2-run/evidence/at2-step02-seated-idle.png` | |
| 3 | The timer is Running and offers only Pause and Finish | Running, only Pause and Finish; O sees STUDYING | Pass | `test-results/at2-run/evidence/at2-step03-observer-studying.png` | |
| 4 | Within 1 s, O sees T as IDLE (PAUSED) | T's tab hidden at 6:00.0; O shows IDLE (PAUSED) after 12 ms | Pass | `test-results/at2-run/evidence/at2-step04-observer-auto-paused.png` | |
| 5 | Without any click, T's timer is Running again, and O sees STUDYING | Back at 8:00.0; Running again without a click; O shows STUDYING after 34 ms | Pass | `test-results/at2-run/evidence/at2-step05-running-again.png` | |
| 6 | The timer is Paused and offers only Resume and Finish | Pause at 13:00.0; only Resume and Finish; O shows IDLE (PAUSED) after 9 ms | Pass | `test-results/at2-run/evidence/at2-step06-paused.png` | |
| 7 | The timer is still Paused; it does not continue on its own | Hidden 14:00.0 to 14:30.0; still Paused at 11:00 active, "Auto-pauses: 1"; O still sees IDLE (PAUSED) | Pass | `test-results/at2-run/evidence/at2-step07-still-paused.png` | |
| 8 | The timer is Running; O sees STUDYING | Resume at 15:00.0; Running; O shows STUDYING after 7 ms | Pass | `test-results/at2-run/evidence/at2-step08-observer-studying.png` | |
| 9 | A result dialog shows an active time of 16 min and +80 points | Finish at 20:00.0: "Session finished! Active time: 16:00 · +80 pts"; top bar 80 pts; T's seat empty on O's screen | Pass | `test-results/at2-run/evidence/at2-step09-result.png`, `test-results/at2-run/evidence/at2-step09-observer-seat-empty.png` | |
| 10 | No frame contains a duration or a point value | 7 timer frames sent: `["timer:start"]` (step 1 and 3), `["timer:autoPause"]`, `["timer:resume"]` (twice), `["timer:pause"]`, `["timer:finish"]`; none has a duration or points | Pass | `test-results/at2-run/evidence/at2-ws-frames-sent.txt` | |
| 11 | One row: `active_duration_sec` equals the active time from the laps ± 2 s (planned 960 s), `paused_count` = 1, `points_earned` = 80 | One row: `active_duration_sec` 960, `paused_count` 1, `points_earned` 80 (stopwatch 960 s, difference 0 s); balance 80 / 80 | Pass | `test-results/at2-run/evidence/at2-run.log` | |
| 12 | The timer unit tests (state transitions, active duration, pause count) run and pass | `npm test` on `da69d63`: 19 suites, 192 tests passed, 0 failed; timer tests: 4 passed (state transitions, active duration, pause count only for automatic pauses, finish) | Pass | `test-results/at2-run/evidence/npm-test.txt` | |

**How the test was run.** Real-time run of the timeline of Section 4.2 (20 minutes) on a local build of commit `da69d63`: server started with `npm start`, client built and served at `http://localhost:3000`, PostgreSQL 16 created with `npm run db:reset`. T (`atest_timer`) and O (`atest_observer`) used two separate Chrome 153 profiles (1280 × 900 px). The tab of T was hidden by bringing another tab of the same window to the front; T's page then reported `visibilityState = hidden`. The sent WebSocket frames of T were recorded with the Chrome DevTools Protocol (the data of the DevTools Network tab), and the lap times by the script clock. All steps were run in order with `docs/PA-3-29-11-2026/test-results/at2-run/run-at2.js`, which can be run again on the demo deployment.

**Notes**
- **Criteria:** AC-2.1 to AC-2.10 passed. Active time 960 s = 6 + 5 + 5 minutes; the manual pause (13:00 to 15:00) and the automatic pause (6:00 to 8:00) are both left out (AC-2.3), and only the automatic pause is counted (AC-2.7).
- **Status changes on O's screen:** 7 ms to 34 ms after the action (AC-2.4 asks for 1 s).
- **No issues** were found; the console showed no errors. SCR-I1 (Section 6) is fixed: the seat message disappears when T takes a seat (step 2).
- **Earlier manual run:** Nadide Zeynep Dedeoğlu also ran a manual 20-minute session (branch `docs/at2-results`); it does not cover steps 4, 5, 7, and 10, so this run is the one recorded here.

### 4.3 AT-3: Buy Items in Virtual Store

**Tester:** Nildeniz Efe · **Code owner:** Işıkalp Karakaş (store server and client, by the commits; the Project Plan assigns the store to Çınar Aktaş, task C-3) · **Date:** 29/11/2026 · **Result:** Pass, 10 of 10 steps passed

**How the test was run.** System test (acceptance level, validation) on a local build of commit `a229f05` of `main`, repeated on `e791e67` with the same result: the server was started with `npm start`, the built client was served by the server at `http://localhost:3000`, and the PostgreSQL 16 database was created with `npm run db:reset` (8 store items). The store steps were done in Google Chrome 153 (1280 px window) through the login page, the direct requests with `curl` as in Appendix B.5, and the checks with the SQL queries of Appendix B.3. The steps were run in order with the script `docs/PA-3-29-11-2026/test-results/at3/run-at3.js`, which anyone can run again on the demo deployment. Full report with every output: [`test-results/AT-3-Store.md`](test-results/AT-3-Store.md).

| Step | Expected result (short) | Observed result | Pass / Fail | Evidence | Issue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 8 items with name, cost, and tier; 5 furniture and 3 clothing items | 8 items; Furniture shows 5, Clothing shows 3; top bar 500 pts, Tier 2; tier bar 500 / 1000 to Tier 3 | Pass | `test-results/at3/evidence/at3-step1-*.png` | |
| 2 | The cards match the "Before step 3" column | 8 of 8 cards as expected | Pass | `at3-step1-store-all.png` | |
| 3 | A success message is shown (for example "Purchased: Wooden desk") | "Purchased: Wooden desk, -300 pts"; top bar 200 pts, Tier 2; desk Owned, Armchair Not enough points; SQL 200 / 500, one inventory row | Pass | `at3-step3-after-purchase.png`, `at3-run.log` | |
| 4 | The request is rejected with an error | `409 ALREADY_OWNED`; SQL still 200 points and one row | Pass | `at3-run.log` | |
| 5 | The card shows Not enough points | Card Not enough points; direct request `409 NOT_ENOUGH_POINTS`; B unchanged (100 / 500, no items) | Pass | `at3-step5-buyer-b.png`, `at3-run.log` | |
| 6 | The card shows Tier 3 required, although C has 950 points | Card Tier 3 required; direct request `403 TIER_LOCKED`; C unchanged (950 / 950, no items) | Pass | `at3-step6-buyer-c.png`, `at3-run.log` | |
| 7 | Exactly one request succeeds | One `200`, one `409 ALREADY_OWNED`; D 30 / 150, one Bookshelf row | Pass | `at3-run.log` | |
| 8 | Exactly one request succeeds, because together they cost 200 points | Bookshelf `200`, Floor lamp `409 NOT_ENOUGH_POINTS`; E 30 / 150, one row | Pass | `at3-run.log` | |
| 9 | Both requests are rejected with an error | `9999` gives `404 ITEM_NOT_FOUND`, `"1 OR 1=1"` gives `400 INVALID_ITEM_ID`; A unchanged; `items` has 8 rows | Pass | `at3-run.log` | |
| 10 | The request is rejected; no test account changes | `401 UNAUTHORIZED`; all test accounts and inventory rows unchanged | Pass | `at3-run.log` | |

**Notes**
- **Criteria:** AC-3.1 to AC-3.9 passed, and AC-4.5 (spending does not lower the tier) in step 3.
- **Server-side rules:** steps 4 to 10 send requests directly, without the client's disabled buttons; the server rejected each one and no rejected request changed any data. Simultaneous requests (steps 7, 8) are serialized by the row lock (`SELECT ... FOR UPDATE`) in `PgStoreRepository`.
- **Browser check (NFR-7):** Chrome at 1280, 1440, and 1920 px without horizontal scrolling; Safari, Firefox, and Edge are planned for P5 (`AT-3-Store.md`, Section 6).
- **Issues:** no step failed. Two minor issues were found (AT3-I2, AT3-I3 in Section 6).
- **Environment:** the run used a local build, not the demo deployment (`AT-3-Store.md`, issue AT3-I4).

### 4.4 AT-4: Calculate Points & Unlock Tiers

**Tester:** Işıkalp Karakaş · **Code owners:** Delfin Kütükçü (points and tiers, `points/`), Nadide Zeynep Dedeoğlu (study timer), Işıkalp Karakaş (session saving `PgSessionRepository`, store screen) · **Date:** 29/11/2026, about 16:05 to 17:30; retest of step 2 about 19:42 to 20:02 · **Result:** Fail in the first run, 6 of 7 steps passed (step 2: a note in the result was missing; the points and the saved data were correct). After the fix of I-AT4-1, step 2 was retested on commit `7c25e4f` and passed (note R-1), so all 7 steps have now passed

**How the test was run.** System test (acceptance level, validation) on a local build of commit `6a634ad` of `main`: the server was started with `npm run dev`, the client with `npm run dev` (Vite) in Google Chrome on macOS, and the local PostgreSQL database `studyloft` was checked with DBeaver. The steps of Section 4.4 of the Acceptance Tests document were followed in order with real sessions of 30, 14, and 15 active minutes, timed with a stopwatch; the browser tab stayed visible during every session. The account `atest_scholar` was registered through the application before step 1 and started with 0 points, 0 lifetime points, and Tier 1 (`evidence/at4-step0-start.jpg`). The server process was built from commit `6ecc22d`, which has the same `server/` code as `6a634ad` (`git diff 6ecc22d 6a634ad -- server` is empty).

| Step | Expected result (short) | Observed result | Pass / Fail | Evidence | Issue |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | The result shows an active time of 30 min and +150 points, without a tier message | "Session finished! Active time: 30:35 · +150 pts", no tier message. Top bar 150 pts, Tier 1. The seat was released after the finish | Pass | `evidence/at4-step1.jpg` | |
| 2 | The result shows an active time of 14 min and +0 points, with a note that at least 15 active minutes are needed | "Active time: 14:30 · +0 pts". Top bar 150 pts, Tier 1 (balances unchanged). **No note about the 15-minute minimum is shown** | Fail | `evidence/at4-step2.jpg` | I-AT4-1 |
| 2 (retest on `7c25e4f`) | The result shows an active time of 14 min and +0 points, with a note that at least 15 active minutes are needed | Before the session: top bar 25 pts, Tier 2. Session of 14:30 without pauses: "Session finished! Active time: 14:30 · +0 pts" and below it "At least 15 active minutes are needed to earn points." Top bar still 25 pts, Tier 2; the seat was released. SQL: `users` 25 / 225 (unchanged); new session 30: (870, 0, 0); sessions 27 to 29 unchanged | Pass | `evidence/at4-retest-start.jpg`, `evidence/at4-retest-step2.jpg`, `evidence/at4-retest-sql-users.jpg`, `evidence/at4-retest-sql-sessions.jpg`, `evidence/sql-at4.txt` | I-AT4-1 (fixed) |
| 3 | The result shows an active time of 15 min, +75 points, and "Tier 2 unlocked". Top bar: 225 points, Tier 2 | "Active time: 15:30 · +75 pts · Tier 2 unlocked!". Top bar 225 pts, Tier 2 | Pass | `evidence/at4-step3.jpg` | |
| 4 | `users`: 225 points and 225 lifetime points; `study_sessions`: (1830 ± 2, 0, 150), (870 ± 2, 0, 0), (930 ± 2, 0, 75), equal to the values shown in steps 1 to 3 | `users`: 225 / 225. Sessions 27, 28, 29 in this order: (1835, 0, 150), (870, 0, 0), (930, 0, 75). Every stored value equals the value shown in the result (30:35 = 1835 s, 14:30 = 870 s, 15:30 = 930 s). Session 1 is 5 s longer than planned (note D-1) | Pass | `evidence/at4-step4-users.jpg`, `evidence/at4-step4-sessions.jpg`, `evidence/sql-at4.txt` | |
| 5 | The tier bar shows Tier 2 and 225 / 1000 lifetime points to Tier 3 | Tier bar "Tier 2 225 / 1000 lifetime pts to Tier 3". Sneakers (200) Buy, Wooden desk (300) Not enough points, Winter coat Tier 3 required; also Floor lamp, Bookshelf, and Hoodie Buy, Armchair Not enough points, Grand piano Tier 4 required | Pass | `evidence/at4-step5.jpg` | |
| 6 | Top bar: 25 points and Tier 2. SQL: 25 points and 225 lifetime points | "Purchased: Sneakers, -200 pts. Added to your inventory." Top bar 25 pts, Tier 2; Sneakers Owned; tier bar still 225 / 1000. SQL: 25 / 225 | Pass | `evidence/at4-step6.jpg`, `evidence/at4-step6-sql.png` | |
| 7 | `tests/points/points.test.ts` passes and contains the TC-04 cases (14 min 59 s gives 0 points, 27 min 45 s gives 135 points, 30 min gives 150 points) and the tier thresholds | `npm test` in `server/` on `6a634ad`: 15 suites passed, 3 skipped (the database tests, because `TEST_DATABASE_URL` was not set); 165 tests passed, 16 skipped, 0 failed. `points.test.ts` passed; it contains the "QA Plan TC-04" cases and the tier thresholds | Pass | `evidence/at4-step7-npm-test.jpg` | |

**Notes**
- **D-1 (test execution, not a defect):** in session 1 the stopwatch plan was Finish at 35:30 (active 30 min 30 s); the application showed and stored 30:35 (1835 s), so Finish was clicked about 5 s late. The stored value equals the shown value, and the whole number of active minutes (30) and the points (+150) are the planned ones. The 30 s margin of the session plan exists for this case.
- **R-1 (retest of step 2):** I-AT4-1 was fixed in PR #22 (merged at 19:35 as commit `7c25e4f`). `client/src/timer/resultNote.ts` returns the note when `earnedPoints` is 0 and the active time is under 15 minutes, and `StudyTimerPanel.tsx` shows it under the result; `resultNote.test.ts` covers 14:30 (note), 15:30 and 30:35 (no note), and 0 points after 15 minutes or more (no note). Only step 2 was repeated, with the same account and the same 14:30 session, because the fix changes only the client display: between `6a634ad` and `7c25e4f` the server changed only for the chat (`chatHandlers.ts`, registered in `app.ts`), and the timer, point, and session code did not change. Steps 1 and 3 to 7 keep their results from the first run. Before the retest the account had 25 points, 225 lifetime points, and Tier 2 (the state after step 6), and the retest did not change them. `npm test` in `client/` on `7c25e4f`: 4 files and 20 tests passed, including the 3 tests of `resultNote.test.ts` (`evidence/at4-retest-npm-test.jpg`).
- **Criteria:** AC-4.1 (30 min gives +150, 15 min gives +75), AC-4.4 (Tier 1 at 150, Tier 2 at 225 with the unlock message once, Sneakers Buy), AC-4.5 (after spending: 25 points, lifetime points 225 and Tier 2 unchanged), AC-4.6 (three rows with duration, pause count, and points; the `finished_at` column is outside the saved screenshot), AC-4.7 (every shown value equals the stored value), AC-4.8 (0 failures), and AC-2.7 (the manual pause of session 1 left `paused_count` at 0) were met. AC-4.2 and AC-4.3 met their thresholds (14:30 gave +0 with unchanged balances and a saved row; 15:30 gave +75), but they are recorded as Fail because step 2 also checks them and failed for the missing note (rule of Section 1.4 of the Acceptance Tests document). After the retest (R-1), AC-4.2 and AC-4.3 pass as well: on `7c25e4f`, 14:30 gave +0 points with the note, unchanged balances (25 / 225), and a saved row (session 30).
- **Independence:** the tester wrote the session saving and the store screen used in steps 4 to 6; the point strategy and the timer were written by other members.
- **Log:** the server log (`evidence/server-at4.log`, user 32) shows the registration, the login, one socket connection for the whole test (no reconnection), and the purchase (`POST /api/store/buy 200`). Timer events are not written to the server log; the sessions are verified with SQL.

## 5. Timing Results

The timing method is described in Appendix C of the Acceptance Tests document.

**AT-1 timing samples** (limit: 200 ms for every sample, AC-1.9)

| Sample | Step | Sent by, time | Received by, time | Latency (ms) |
| :--- | :--- | :--- | :--- | ---: |
| 1 | 3 | A 18:46:21.640 (`seat:take`) | B 18:46:21.642 (`room:state`) | 2 |
| 2 | 4 | B 18:47:07.198 (`seat:take`) | A 18:47:07.199 (`room:state`) | 1 |
| 3 | 6 (repeated) | C 19:05:03.443 (`seat:take`, C's clock) | A 19:05:03.427, B 19:05:03.427; C 19:05:03.463 | 20 on C's clock (T-1) |
| 4 | 7 | A 18:49:44.035 (`timer:start`) | B 18:49:44.037 (`room:state`) | 2 |
| 5 | 8 | A 18:50:21.659 (`timer:pause`) | B 18:50:21.661 (`room:state`) | 2 |
| 6 | 9 (text) | A 18:51:20.873 (`chat:message`) | B 18:51:20.876 (`chat:new`) | 3 |
| 7 | 9 (emoji) | A 18:51:22.280 (`chat:emoji`) | B 18:51:22.282 (`chat:new`) | 2 |
| 8 | 10 | B 18:52:57.419 (`chat:message`) | A 18:52:57.420 (`chat:new`) | 1 |
| 9 | 12 (repeated) | C 19:05:36.713 (`chat:message`, C's clock) | A 19:05:36.696, B 19:05:36.696; C 19:05:36.719 | 6 on C's clock (T-1) |
| 10 | 14 (repeated) | C 19:06:03.088 (`library:leave`, C's clock) | A 19:06:03.076, B 19:06:03.079 | A and B within 3 ms of each other (T-1) |

**AT-2 and AT-4 lap times**

| Test | Session | Action | Planned time | Lap time |
| :--- | :--- | :--- | :--- | :--- |
| AT-2 | 1 | Tab hidden | 6:00 | 6:00.0 |
| AT-2 | 1 | Back on the tab | 8:00 | 8:00.0 |
| AT-2 | 1 | Pause | 13:00 | 13:00.0 |
| AT-2 | 1 | Tab hidden, back | 14:00, 14:30 | 14:00.0, 14:30.0 |
| AT-2 | 1 | Resume | 15:00 | 15:00.0 |
| AT-2 | 1 | Finish | 20:00 | 20:00.0; shown and stored active time 16:00 (960 s) |
| AT-4 | 1 | Finish (after Pause at 20:00 and Resume at 25:00) | 35:30 | Lap not recorded; shown and stored active time 30:35 (1835 s), see D-1 |
| AT-4 | 2 | Finish | 14:30 | Lap not recorded; shown and stored active time 14:30 (870 s) |
| AT-4 | 3 | Finish | 15:30 | Lap not recorded; shown and stored active time 15:30 (930 s) |
| AT-4 | retest of 2 | Finish | 14:30 | Lap not recorded; shown and stored active time 14:30 (870 s), session 30 |

## 6. Issues Found

Every step that failed, and every smaller issue found during the tests, is listed here with its cause and a proposed solution.

| ID | Test / step | Severity (QA Plan labels) | What happened | Cause | Proposed solution | GitHub Issue | Verification result |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| I-AT4-1 | AT-4 / 2 | `severity: low` | The result of a session under 15 active minutes shows "+0 pts" without the note that at least 15 active minutes are needed | The note is not implemented in `client/src/components/StudyTimerPanel.tsx`; the server result is correct (0 points, balances unchanged, session saved) | Show "At least 15 active minutes are needed to earn points." when `earnedPoints` is 0 and `activeDurationSec` is below 900, then repeat AT-4 step 2 | Not opened: Issues are turned off in the repository, so the defect is tracked in this report. Fixed in PR #22 (`7c25e4f`); AT-4 step 2 retested with Pass on 29/11/2026 (note R-1 of Section 4.4) | Pass: AT-4 step 2 retested on `7c25e4f` (29/11/2026), note R-1 |
| AT3-I2 | AT-3 / 1 | Minor | Every furniture card shows the same chair icon and every clothing card the same shirt icon | One icon per item type in `StorePage.tsx` | One image or icon per item | To be opened | Not verified yet (open) |
| AT3-I3 | AT-3 (browser check) | Minor | The browser console shows `404 Not Found` for `/favicon.ico` | No favicon in `client/` | Add a favicon to `client/public/` and link it in `client/index.html` | To be opened | Not verified yet (open) |
| SCR-I1 | AT-2 / 2 | Minor | After Start without a seat, "Please take a seat in the library first." stays visible after the user takes a seat | The error of `StudyTimerPanel.tsx` is cleared only at the next timer action | Clear the error when the user's seat in `room:state` changes from empty to a seat | Fixed in PR #21 (`8895433`); checked in AT-2 step 2 on `da69d63` | Pass: checked in AT-2 step 2 on `da69d63` |

## 7. Analysis

- **Overall result:** all 4 acceptance tests pass, and all 44 of 44 steps pass (AT-1 15/15, AT-2 12/12, AT-3 10/10, AT-4 7/7). In the first runs 43 of 44 steps passed: AT-4 step 2 failed only because a note was missing in the result (I-AT4-1); the points and the saved data were already correct. The note was added in PR #22, and the retest of step 2 on `7c25e4f` passed (note R-1). `npm test` on `da69d63` passed with 0 failures (192 server tests, 20 client tests).
- **What works well:** the four design patterns passed their tests.
  - *Observer (UC1, AT-1):* seat, status, and chat updates reached all clients in 1 to 20 ms (limit 200 ms); occupied seats, the 140-character limit, and script text were handled correctly.
  - *State (UC2, AT-2):* the timer moved only through the allowed states, paused automatically when the tab was hidden, and stored exactly 960 s and 80 points; no frame from the client carried a duration or points.
  - *Factory (UC3, AT-3):* the 8 items were created with the right type, cost, and tier; the server rejected every invalid or simultaneous request without changing data (row lock in `PgStoreRepository`).
  - *Strategy (UC4, AT-4):* points (0 under 15 minutes, 5 per minute above) and tier unlocks matched the plan, and every shown value equals the stored value.
- **What does not work:** no step fails now. Three minor issues remain, none of them blocks a use case:
  - AT3-I2: all furniture cards show the same chair icon and all clothing cards the same shirt icon (one icon per item type in `StorePage.tsx`).
  - AT3-I3: the console shows `404 Not Found` for `/favicon.ico` (no favicon in `client/`).
  - AT3-I4: AT-3, like the other tests, was run on a local build, not on the demo deployment (`AT-3-Store.md`).
- **Risks for the demo:**
  - *Different commits:* each test ran on a different commit (`4234cf8`, `da69d63`, `a229f05`, `6a634ad`/`7c25e4f`), and none ran on the demo deployment. We avoid this by running all four tests again on the final `main` commit on the demo machine (the scripts `run-at2.js` and `run-at3.js` can be reused).
  - *Timer auto-pause:* the timer pauses when its tab is hidden. If the presenter switches to slides or another tab during the demo, the session pauses. We will use a separate window for the timer user and keep it visible.
  - *Browsers:* only Chrome was checked (NFR-7); Safari, Firefox, and Edge are not tested yet. The demo will use Chrome until they are checked.
  - *Setup:* the server needs PostgreSQL and the environment variables of the Deployment Plan; a missing variable stops the demo. The setup will be done and checked the day before, from a clean clone.
  - *Timing method (AT-1):* the guest window had a clock offset (note T-1). A repeated run will use three Chrome profiles.
- **Plan (P5 Testing and Stabilization, 06/12/2026 to 16/12/2026):**

  | Task | Owner | Done when |
  | :--- | :--- | :--- |
  | Fix AT3-I2 (one icon per item) and AT3-I3 (favicon), then repeat AT-3 | Işıkalp Karakaş (store), Nildeniz Efe (client) | AT-3 10/10 and no console errors |
  | Browser check in Safari, Firefox, and Edge (NFR-7) | Nildeniz Efe | Screenshots at 1280, 1440, 1920 px in each browser |
  | Run AT-1 to AT-4 and `npm test` on the final `main` commit on the demo deployment (closes AT3-I4) | Çınar Aktaş, with each test's owner | All 44 steps Pass; this report updated |
  | Repeat AT-1 timing with three Chrome profiles | Delfin Kütükçü | All 10 samples on one clock, under 200 ms |
  | Demo rehearsal from a clean clone with the Deployment Plan | All members | Full demo runs without errors |

## 8. Logs and Outputs

| Item | File | Notes |
| :--- | :--- | :--- |
| `npm test` output | `evidence/npm-test.txt` | commit `da69d63`: 19 server suites (192 tests), the timer tests in detail, and 4 client files (20 tests), 0 failures |
| Deployment log | `evidence/deployment-log.txt` | reference deployment from a clean clone (Deployment Plan, Section 8) |
| SQL outputs (Appendix B.3 queries) | `test-results/at3/evidence/at3-run.log` (AT-3), `evidence/sql-at4.txt` (AT-4) | |
| Screenshots | `test-results/at3/evidence/` (AT-3), `evidence/at4-*.jpg` (AT-4), `test-results/screenshots/` (key steps of AT-1, AT-2, AT-4) | |
| WebSocket frames and timing samples (AT-1, AT-2) | `evidence/ws-at1-A-1.jpg`, `ws-at1-A-2.jpg`, `ws-at1-B-1.jpg`, `ws-at1-B-2.jpg`, `ws-at1-C.jpg`, `timing-at1.txt` (AT-1); `test-results/at2-run/evidence/at2-ws-frames-sent.txt` (AT-2) | AT-1: *Messages* list of each window, filtered with `seat\|timer\|chat\|room\|library` |
| AT-1 screenshots | `evidence/at1-step01-no-login.jpg` to `evidence/at1-step14-c-left.jpg`, and `at1-step06-repeat-c-seated.jpg`, `at1-step12-repeat-script.jpg`, `at1-step14-repeat-c-left.jpg` | one per step; the three repeated steps of note T-2 |
| AT-4 SQL outputs | `evidence/sql-at4.txt` | steps 4 and 6, with the screenshots `at4-step4-users.jpg`, `at4-step4-sessions.jpg`, `at4-step6-sql.png`; the retest of step 2, with `at4-retest-sql-users.jpg`, `at4-retest-sql-sessions.jpg` |
| AT-4 server log | `evidence/server-at4.log` | server log of the test day; the AT-4 account is user 32 |
| AT-4 screenshots | `evidence/at4-step0-start.jpg` to `evidence/at4-step7-npm-test.jpg` | one or two per step |
| AT-4 retest of step 2 | `evidence/at4-retest-start.jpg`, `at4-retest-step2.jpg`, `at4-retest-sql-users.jpg`, `at4-retest-sql-sessions.jpg`, `at4-retest-npm-test.jpg` | commit `7c25e4f`; note R-1 of Section 4.4 |
| AT-3 run output, SQL, and curl | `test-results/at3/evidence/at3-run.log`, `at3-results.json` | every step with its request, answer, and SQL check |
| AT-3 server log and `npm test` | `test-results/at3/evidence/server.log`, `npm-test.log` | commit `a229f05` |
| AT-3 screenshots and browser check | `test-results/at3/evidence/at3-step*.png`, `nfr7-chrome*.png` | Figures 1 to 6 of `AT-3-Store.md` |
| Screenshots of AT-1, AT-2, AT-4 key steps | `test-results/screenshots/` | index with the step and criteria of each file in `README.md` |
| AT-2 run output, lap times, SQL | `test-results/at2-run/evidence/at2-run.log`, `at2-results.json` | every step with its time and check |
| AT-2 screenshots and server log | `test-results/at2-run/evidence/at2-step*.png`, `server.log` | commit `da69d63` |
