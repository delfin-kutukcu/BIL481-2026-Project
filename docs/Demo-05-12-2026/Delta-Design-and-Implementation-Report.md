# Delta Design & Implementation Report

**BIL 481 Software Engineering - Project Demo (Fall 2026)**  
**Group:** DINC | **Version:** 0.1 (draft) | **Date:** 01/12/2026  
**Baseline:** Design Document v1.0 (PA-2, 15/11/2026) and the code of Assignment 3 (`main` at `fe2a050`, 29/11/2026)  
**Delta:** `main` at `28d851b` (01/12/2026)

## Table of Contents
1. [Purpose and Scope](#1-purpose-and-scope)
2. [Review Findings and Improvement Prioritization](#2-review-findings-and-improvement-prioritization)
3. [Selected Improvement: Reconnection (FR-15)](#3-selected-improvement-reconnection-fr-15)
4. [Architecture Update](#4-architecture-update)
5. [Architectural and Design Decisions](#5-architectural-and-design-decisions)
6. [Design Patterns](#6-design-patterns)
7. [Effect on Quality Factors, Metrics, Requirements, and Test Cases](#7-effect-on-quality-factors-metrics-requirements-and-test-cases)
8. [Traceability](#8-traceability)
9. [Testing and Bug Fixing in This Change](#9-testing-and-bug-fixing-in-this-change)
10. [Known Limitations and Next Steps](#10-known-limitations-and-next-steps)
11. [Task Matrix and Contributors](#11-task-matrix-and-contributors)

## 1. Purpose and Scope
This report describes what changed in the design and in the implementation **after Assignment 3**, why it changed, and how the change was kept traceable. It covers:
- the review findings that were collected during the project and the selection of the findings that are addressed before the demo (Section 2);
- the selected improvement, automatic reconnection (FR-15, NFR-2), which is part of the demo scenario (Use Case 1 *Interact in Library* and Use Case 2 *Manage Study Timer*);
- its effect on the architecture, the design patterns, the quality factors, the requirements, the test cases, and the traceability links.

The schedule change that frames this work (demo on 5 December, Sprint 2 features postponed) is recorded in [CR-001](CR-001-Demo-Date-and-Scope.md).

## 2. Review Findings and Improvement Prioritization
### 2.1 Sources of the findings
The course staff did not send written review feedback on the project assignments. The findings below therefore come from the **internal reviews** of the team:
- acceptance test runs of Assignment 3 (Test Results Report, Section 6);
- the code review of `main` on 01/12/2026 before the Sprint 2 work (Project Manager);
- reviews of pull requests and of the documents.

### 2.2 Prioritization method
Each finding gets a **severity** (High / Medium / Low, as in the QA Plan bug tracking), the information whether it lies **inside the demo scenario** (UC1 + UC2), and an **effort estimate** in person-hours (expert judgment and analogy, the method of Project Plan Section 10.1; estimates include tests and review).

The **cost** of a finding is its effort in person-hours, the same unit as the effort budget of the project (Project Plan Section 9: 540 person-hours; there is no money budget).
`[Nadide: add the cost formula and the hourly rate as covered in the course, e.g. cost = effort × rate, and the totals.]`

**Selection rule.** A finding is selected when (1) it lies inside the demo scenario or affects what the demo must show (traceability, tests), and (2) the sum of the selected efforts fits into the time that remains next to the demo work. From 1 to 5 December the team has about 31 person-hours, and the demo work itself needs about 40.5 h (CR-001, Section 3); improvements must therefore be small. Within the candidates, higher severity and lower effort come first.

### 2.3 Findings, effort, and decision
| ID | Finding | Source | Severity | In demo scenario | Effort (h) | Decision |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| RF-1 | **A dropped connection freed the seat at once, while the server timer of the user kept running without limit.** A user who never came back could finish the session later and get points for the offline time (risk R4). FR-15 (priority M) was not implemented. | Code review, 01/12/2026 | High | Yes (UC1, UC2) | 8 | **Selected**, implemented (PR #28) |
| RF-2 | Traceability gap after RF-1: the Acceptance Tests document still lists FR-15 as out of scope (P5), and the new test files are not in Appendix A. | Document review, 01/12/2026 | Low | Yes (traceability is shown) | 0.5 | **Selected** |
| RF-3 | `404 Not Found` for `/favicon.ico` in the browser console (AT3-I3). | Test Results, Section 6 | Low | Visible in every recording | 0.5 | Selected if time remains |
| RF-4 | Every store item of a type shows the same icon (AT3-I2). | Test Results, Section 6 | Low | No (UC3) | 2 | Not selected (backlog) |
| RF-5 | `server/package-lock.json` is missing, so `npm ci` fails; there is no CI workflow yet (NFR-8, task C-5). | Code review, 01/12/2026 | Medium | No | 1 (+16 for CI) | Not selected (P5) |
| RF-6 | Sprint 2 features outside the scenario: FR-2, FR-11, FR-12, FR-13, FR-14, FR-16 history UI, NFR-4 account deletion. | Project Plan, Section 10.4 | - | No | 121 | Not selected (CR-001) |
| I-AT4-1 | No "+0 points" note for sessions under 15 active minutes. | Test Results, Section 6 | Low | Yes (UC2 finish) | - | Already fixed (PR #22) |
| SCR-I1 | Seat warning stayed after taking a seat. | Test Results, Section 6 | Low | Yes (UC2) | - | Already fixed (PR #21) |

**Selected effort:** RF-1 + RF-2 = 8.5 h (9 h with RF-3). RF-1 is the only finding with severity High; it lies in both use cases of the scenario, it closes a requirement of priority M, and it was planned for P4 anyway (task D-4, 22 h in the baseline), so it costs no extra budget.

## 3. Selected Improvement: Reconnection (FR-15)
**Requirements.**
- **FR-15 (M):** if a WebSocket connection drops, the client reconnects automatically with exponential backoff and the user's seat, status, and timer state are restored; a "reconnecting" indicator is shown meanwhile. Verification: disconnect for 10 s during a session; after reconnect the same seat and elapsed time are restored.
- **NFR-2 (Reliability):** the server keeps the authoritative timer, so at most 5 s of study progress are lost after a disconnect; reconnection succeeds within 30 s after the network returns.

**Behavior before the change** (`fe2a050`): on `disconnect`, `libraryHandlers` called `LibraryRoom.leaveRoom()`. The seat became empty for everyone at once. The `StudyTimer` of the user stayed in the server's timer map and was never stopped. The client already reconnected (Socket.io default) and showed "Reconnecting…", but after reconnecting the user had no seat while the timer still said RUNNING.

**Behavior after the change** (`8406e04`, PR #28):
- When the **last** open socket of a user closes, a **grace period of 30 s** starts. The seat and the status are kept; only the observer (the closed connection) is detached, so the other users see nothing change.
- **Reconnect within 30 s:** the grace period is cancelled; the new connection receives `timer:state` and, after `library:join`, the same seat and status. The timer continued on the server, so **no study time is lost**.
- **No reconnect within 30 s:** a running or paused session is finished **at the moment of the disconnect**, points are awarded (FR-8), the session is saved (FR-16), and the user leaves the library (the seat becomes empty for the others).
- Closing one of two open tabs is not a disconnect: the user leaves at once, as before.
- The client's backoff settings are written out explicitly (1 s doubling up to 5 s, ±50 % randomization, unlimited attempts).

## 4. Architecture Update
The tiers of the architecture (Design Document Section 1: client, real-time/WebSocket, application/REST, data) do not change. The change is inside the **real-time tier**: a new component, `ReconnectionManager`, sits between the Socket.io connection events and the existing library and timer handlers.

**Before (Assignment 3):**
```mermaid
flowchart LR
  C[React client<br/>SocketContext] -- Socket.io --> IO[Socket.io server<br/>socketAuth]
  IO --> LH[libraryHandlers]
  IO --> TH[timerHandlers]
  LH -- "disconnect → leaveRoom()" --> LR[LibraryRoom<br/>Observer subject]
  TH --> ST[StudyTimer<br/>State context]
  TH --> PS[PointService] --> DB[(PostgreSQL<br/>SessionRepository)]
```

**After (FR-15):**
```mermaid
flowchart LR
  C["React client<br/>SocketContext +<br/>RECONNECTION_OPTIONS"] -- Socket.io --> IO[Socket.io server<br/>socketAuth]
  IO --> RH[reconnectionHandlers]
  RH --> RM["ReconnectionManager<br/>open sockets per user,<br/>30 s grace period"]
  IO --> LH[libraryHandlers]
  IO --> TH[timerHandlers]
  LH -- "isConnected?" --> RM
  LH -- "last socket: detach<br/>else: leaveRoom" --> LR["LibraryRoom<br/>Observer subject"]
  RM -- "onGraceExpired<br/>userId, disconnectedAtMs" --> TH
  RM -- "onGraceExpired: leaveRoom" --> LR
  TH -- "finishAndSave userId, atMs" --> ST["StudyTimer<br/>finishTimer atMs"]
  TH --> PS[PointService] --> DB[(PostgreSQL<br/>SessionRepository)]
```

**New and changed elements.**

| Element | Kind | Change |
| :--- | :--- | :--- |
| `server/src/sockets/ReconnectionManager.ts` | New class | Counts the open sockets per user; starts, cancels, and ends the grace period; notifies registered handlers (`onGraceExpired`). Constant `GRACE_PERIOD_MS = 30000`. |
| `server/src/sockets/reconnectionHandlers.ts` | New module | Reports every authenticated socket (`socketConnected` / `socketDisconnected`). Registered **first**, because Socket.io runs `disconnect` listeners in the order they were added. |
| `server/src/sockets/libraryHandlers.ts` | Changed | On disconnect: `detach()` if it was the last socket, otherwise `leaveRoom()` (old code kept as a comment). |
| `server/src/sockets/timerHandlers.ts` | Changed (refactoring) | The finish-and-save code of `timer:finish` moved unchanged into `finishAndSave(userId, atMs?)`, which is also called when the grace period ends. |
| `server/src/timer/StudyTimer.ts` | Changed | `finishTimer(atMs?)`: with `atMs` the session ends at that moment; without it, the behavior is unchanged. |
| `server/src/app.ts` | Changed | Creates the manager and wires the handlers in the required order; `graceMs` is configurable for tests. |
| `client/src/reconnection.ts`, `client/src/SocketContext.tsx` | New / changed | Explicit exponential backoff settings. |
| `LibraryRoom` | Unchanged | The existing `detach()`, `attach()`, `joinRoom()`, `leaveRoom()` are enough; `joinRoom()` keeps the seat of a user who is still in the room. |

The updated UC1 and UC2 class, sequence, and state diagrams are in the Design Document (version 1.6, Sections 3.1 and 3.2): [UC1 class](../PA-2-15-11-2026/images/uc1_UML.png), [UC1 sequence](../PA-2-15-11-2026/images/uc1_sequence.png), [UC2 class](../PA-2-15-11-2026/images/uc2_UML.png), [UC2 sequence](../PA-2-15-11-2026/images/uc2_sequence.png), [UC2 state](../PA-2-15-11-2026/images/uc2_state.png).

## 5. Architectural and Design Decisions
| ID | Decision | Alternatives considered | Reason |
| :--- | :--- | :--- | :--- |
| DD-1 | Grace period of **30 s** after the last socket closes. | Shorter (e.g. 10 s); no grace period. | 30 s is the reconnection limit of NFR-2. The client's longest wait between attempts is 7.5 s (5 s × 1.5), so a returning network is noticed well inside the period. |
| DD-2 | **Decision A:** if nobody comes back, the session is **finished and saved at the moment of the disconnect**. | **B:** keep the timer paused (backdated to the disconnect) on the server until the user returns. | A leaves no orphaned timers in memory, needs no new state ("paused without a seat"), and is simpler to test in the time available. The offline time is never counted, which closes risk R4. B would be friendlier but adds states and memory that grows with users who never return. Decided by the Project Manager on 01/12/2026. |
| DD-3 | Count **open sockets per user**; only the last closed socket starts the grace period. | React to every `disconnect`. | A user can have two tabs (library and store). Closing one of them must not keep a "ghost" seat for 30 s. |
| DD-4 | The server cannot tell "tab closed" from "network lost" (both are a transport close), so **both** use the grace period. `library:leave` still frees the seat at once. | Free the seat at once on tab close. | Not detectable reliably. Consequence: acceptance criterion AC-1.8 was updated (Section 7.3). |
| DD-5 | Reuse the existing finish-and-save path (`finishAndSave`) for the grace period. | A second, separate implementation for the timeout. | One implementation of points (FR-8) and saving (FR-16); the existing tests of `timer:finish` still cover it. |
| DD-6 | `finishTimer(atMs?)` with an optional parameter. | A new method or a new timer state. | Backward compatible: all callers and tests of Assignment 3 stay unchanged. |
| DD-7 | `ReconnectionManager` is passed to the handlers as an **optional dependency**. | A global singleton. | The Sprint 1 unit tests that build the handlers without it keep the old behavior; the new tests inject a manager with a short grace period and a fake clock. |
| DD-8 | Write the client backoff settings explicitly, although they equal the Socket.io defaults. | Rely on the defaults. | Makes the requirement ("exponential backoff") visible in the code and testable (`client/src/reconnection.test.ts`). |

## 6. Design Patterns
**Observer (UC1) - extended, not changed.** `LibraryRoom` is still the subject and `UserClient` the observer. The change uses the subject's existing `detach()` and `attach()` operations in a new way: a dropped connection detaches only the observer while the user stays in the room's state; a reconnecting client is attached again as a new observer. No new method was added to `LibraryRoom`.

**State (UC2) - one new trigger, no new state.** The states Idle, Running, and Paused are unchanged. The transitions Running → Idle and Paused → Idle can now also be triggered by "grace period expired", which calls `finishTimer(disconnectedAtMs)`. During the grace period the state does not change. The UC2 state diagram shows this trigger (Design Document v1.5).

**Strategy (UC4) - unchanged.** Points of a session finished by the grace period are computed by the same `PointService` and `StandardPointStrategy`.

**`ReconnectionManager` - publish/subscribe for one event.** Handlers subscribe with `onGraceExpired(handler)`; the manager notifies all of them when a grace period ends. This follows the idea of the Observer pattern (the timer handler and the library wiring are subscribers), without a separate interface hierarchy. No other new design pattern was introduced; the change was kept inside the patterns that were already in the design.

## 7. Effect on Quality Factors, Metrics, Requirements, and Test Cases
### 7.1 Quality factors and metrics (QA Plan, Section 2)
| Quality factor | Metric and target | Before the change | After the change | Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **2. Reliability & Fault Tolerance** (NFR-2) | Study time lost per disconnect **≤ 5 s** | Not met: the seat was lost; the timer kept running without a seat | **0 s** when the user reconnects within 30 s (timer continues on the server) | `timer/timerReconnect.test.ts`: 20:00 studied, 10 s offline → RUNNING at 20:10, same seat, status STUDYING |
| | Reconnection **< 30 s** after the network returns | Client reconnects (defaults), but the state was not restored | Longest wait before the next attempt 7.5 s; state restored on reconnect | `client/src/reconnection.test.ts`; `library/reconnectSockets.test.ts` |
| | Reconnection success **≥ 90 %** (9/10) | Not measured | Not measured yet | TC-10 manual run (Section 10) |
| **3. Security & Data Integrity** (NFR-3, risk R4) | No points for time that was not studied | Not met: offline time could be counted without limit | Offline time is never counted: the session ends at the disconnect | `timer/timerReconnect.test.ts`: 20 min studied, no reconnect → 20 min saved, 100 points |
| **1. Performance** (NFR-1) | ≥ 95 % of broadcasts < 200 ms | - | Not affected: a disconnect within the grace period sends **no** broadcast; the end of a grace period sends one `room:state`, as a leave did before | - |
| Usability (NFR-6) | - | A short network drop moved the user out of the seat | The user keeps the seat; the "Reconnecting…" banner (already present) is shown | - |

### 7.2 Requirements
| Requirement | Effect |
| :--- | :--- |
| FR-15 | Implemented (was planned for Sprint 2). |
| NFR-2 | The reconnection part is now implemented and testable (the timer part was already server-authoritative). |
| FR-3 | Leaving on disconnect now happens after the grace period; see AC-1.8. |
| FR-6, FR-8, FR-16 | Unchanged rules; the grace period reuses the same finish, points, and saving code. |

No requirement was added, removed, or re-prioritized.

### 7.3 Acceptance criteria and test cases
- **AC-1.8 updated** (Acceptance Tests v1.0, PR #27): the seat becomes empty at once after `library:leave`, and at the latest 30 s after the connection drops. AT-1 is still valid: in step 14 user C opens the store page, and the client sends `library:leave` when the library screen closes (`client/src/library/useLibraryRoom.ts`), so the seat is still freed at once.
- **TC-10** (QA Plan, *Network Drop Recovery & Timer Preservation*) can now be executed; until now FR-15 was not implemented.
- **New automated tests:** 22 server tests and 3 client tests (Section 9). All tests of Assignment 3 pass without change.

## 8. Traceability
| Requirement | Design | Implementation | Acceptance criteria / test cases | Automated tests | Change records |
| :--- | :--- | :--- | :--- | :--- | :--- |
| FR-15 | Design Doc 2.2 (Reconnection), 3.1 step 6, UC1 class and sequence diagrams (v1.5, v1.6), 3.2 step 7, UC2 sequence and state diagrams | `sockets/ReconnectionManager.ts`, `sockets/reconnectionHandlers.ts`, `sockets/libraryHandlers.ts`, `client/src/reconnection.ts`, `client/src/SocketContext.tsx`, `sockets/timerHandlers.ts` (`timer:state` after a reconnect), `client/src/pages/LibraryPage.tsx` ("Reconnecting…" banner) | AC-1.8, TC-10 | `library/reconnectionManager.test.ts` (9), `library/reconnectSockets.test.ts` (5), `client/src/reconnection.test.ts` (3) | PR #28 (code), PR #26 and #29 (diagrams), PR #27 (acceptance tests), PR #33 (acceptance tests v1.1) |
| NFR-2 | Design Doc 2.2, 3.2, UC2 class, sequence, and state diagrams (v1.5) | `sockets/timerHandlers.ts` (`finishAndSave`), `timer/StudyTimer.ts` (`finishTimer(atMs)`) | AC-2.9, TC-10; QA Plan quality factor 2 | `timer/timerReconnect.test.ts` (8) | PR #28, PR #26, PR #27, PR #33 (acceptance tests v1.1) |

Server paths are under `server/src/`, server test paths under `server/tests/`.

**How the traceability was maintained.**
- The code, the diagrams, and the acceptance criteria were changed on the **same day** in linked pull requests; the code was merged first (#28), then the documents that describe it (#26, #27, #29).
- The method names in the diagrams were checked against the merged code (`ReconnectionManager`, `socketConnected`, `socketDisconnected`, `onGraceExpired`, `finishAndSave`, `finishTimer(atMs)`, `detach`).
- Every test file names the requirement it verifies in its `describe` title (e.g. "ReconnectionManager (FR-15, NFR-2)").
- Code that changed behavior was kept as a comment next to the new code, with the requirement that caused the change.

## 9. Testing and Bug Fixing in This Change
**Test results** (01/12/2026, on the merge result of PR #28 and again on `main`):

| Suite | Before (`fe2a050`) | After (`main`) |
| :--- | :--- | :--- |
| Server (Jest) | 176 passed, 16 skipped | **198 passed**, 16 skipped |
| Client (Vitest) | 20 passed | **23 passed** |
| TypeScript (server and client) | no errors | no errors |

The 16 skipped server tests need a real PostgreSQL database (as in Assignment 3).

**New test cases (automated).**

| File | What is verified |
| :--- | :--- |
| `library/reconnectionManager.test.ts` | 30 s grace period; reconnect cancels it; two tabs; independent users; first connection vs. reconnection; `close()` (fake timers, no real waiting) |
| `library/reconnectSockets.test.ts` | Over real Socket.io connections: seat kept during the grace period; same seat after reconnect and the new connection receives updates; seat empty after the grace period; `library:leave` still immediate; one of two tabs closed |
| `timer/timerReconnect.test.ts` | `finishTimer(atMs)` for running, paused, and idle timers; reconnect within the grace period restores seat, status, and timer (20:10); no reconnect → 20 min saved, 100 points, seat empty; idle timer → nothing saved; `timer:finish` unchanged after the refactoring |
| `client/src/reconnection.test.ts` | Backoff settings; longest wait 7.5 s < 30 s |

**Bugs found and fixed during this change.**

| ID | Bug | Found by | Fix | Verification |
| :--- | :--- | :--- | :--- | :--- |
| RF-1 | Seat freed at once on disconnect; server timer never stopped (offline time counted) | Code review, 01/12/2026 | Grace period and finish at the disconnect moment (PR #28, `8406e04`) | New tests above; 198 server tests pass |
| B-1 | In the new socket tests, a grace timer of the previous test fired late and changed the room of the next test (one test timed out) | Running the new tests | Each test's handler keeps its own room; the grace periods are cancelled only after the server has closed its sockets | `library/` tests run three times: 52/52 pass each time |

B-1 was a defect of the test code, not of the product code.

## 10. Known Limitations and Next Steps
| ID | Limitation | Effect | Possible solution (effort) |
| :--- | :--- | :--- | :--- |
| L-1 | When the grace period ends, `session:result` cannot be sent, because the user is offline. | On return the timer shows IDLE; the session is saved and the points are in the balance, but the result window is not shown. | Keep the last result per user and send it on the next connection (≈ 3 h). |
| L-2 | With two tabs open, a network drop closes both sockets; the first to time out still sees the other open and leaves the library at once. | Such a user can lose the seat on a network drop. | Count the sockets per user only for the library tab (≈ 2 h). |
| L-3 | Room and timer state live in the memory of one server process. | A restart loses the state; several server instances would not share it (NFR-5). | Shared store such as Redis (larger change, not planned). |
| L-4 | TC-10 has not been run manually yet (Chrome DevTools, network off for 15 s), and the 9/10 success rate is not measured. | The metric "≥ 90 % success" has no evidence yet. | Run TC-10 ten times before the recording and record the results in the Test Results Report `[Çınar]`. |

## 11. Task Matrix and Contributors
| Section | Responsible | Contribution |
| :--- | :--- | :--- |
| 1, 3-10 | Delfin Kütükçü | FR-15 design and implementation, report |
| 2 (effort and cost) | Nadide Zeynep Dedeoğlu | `[to fill: cost calculation]` |
| 4, 8 (diagrams referenced) | Işıkalp Karakaş | UC1 and UC2 diagrams and Acceptance Tests updated for FR-15 |
| 10 (L-4) | Çınar Aktaş | `[to fill: TC-10 run]` |

**Contributors:** Delfin Kütükçü `[others to be added when they contribute]`

| Version | Date | Description | Author |
| :--- | :--- | :--- | :--- |
| 0.1 | 01/12/2026 | First draft | Delfin Kütükçü |
