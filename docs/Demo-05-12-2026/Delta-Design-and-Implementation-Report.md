# Delta Design & Implementation Report

**BIL 481 Software Engineering - Project Demo (Fall 2026)**  
**Group:** DINC | **Version:** 1.0 | **Date:** 02/12/2026  
**From (PA2):** Design Document v1.0 and QA Plan, `main` at `4c61834` (15/11/2026)  
**To (PA3):** Design Document v1.4, Deployment Plan, Acceptance Tests and Criteria, Test Results Report v1.0, and the implementation of the four use cases, `main` at `fe2a050` (29/11/2026)  
**Where to find these versions:** the folders `docs/PA-2-15-11-2026/` and `docs/PA-3-29-11-2026/` hold the documents as submitted on each due date. Design Document v1.4 (updated between PA2 and PA3) is in the tag [`PA3-submission`](https://github.com/delfin-kutukcu/BIL481-2026-Project/blob/PA3-submission/docs/Design-Document.md); the PA2 state is in the tag [`PA2-submission`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA2-submission/docs).

## Table of Contents
1. [Purpose and Scope](#1-purpose-and-scope)
2. [Review Findings and Improvement Prioritization](#2-review-findings-and-improvement-prioritization)
3. [Architecture Update](#3-architecture-update)
4. [Architectural and Design Decisions](#4-architectural-and-design-decisions)
5. [Design Patterns](#5-design-patterns)
6. [Effect on Quality Factors, Metrics, Requirements, and Test Cases](#6-effect-on-quality-factors-metrics-requirements-and-test-cases)
7. [Traceability](#7-traceability)
8. [Testing and Bug Fixing](#8-testing-and-bug-fixing)
9. [Open Points at PA3](#9-open-points-at-pa3)
10. [Task Matrix and Contributors](#10-task-matrix-and-contributors)

## 1. Purpose and Scope
This report describes the **delta between PA2 and PA3**: how the design of PA2 was implemented, which review findings were addressed on the way, which design and architectural decisions were made during the implementation, and how these changes affected the quality factors, the requirements, the test cases, and the traceability links.

At PA2 only the points and tier module (Use Case 4) existed as code (`server/src/points`, `server/src/models`, 18 unit tests). At PA3 the four use cases of the Design Document were implemented and accepted: UC1 *Interact in Library*, UC2 *Manage Study Timer*, UC3 *Buy Items in Virtual Store*, UC4 *Calculate Points & Unlock Tiers*.

Changes made after the PA3 submission are not part of this report.

## 2. Review Findings and Improvement Prioritization
### 2.1 Sources of the findings
The findings come from the reviews done between PA2 and PA3:
- **design reviews** of the Design Document while the implementation started (Design Document change record v1.1-v1.4);
- **pull request reviews** (reviews recorded on PRs #4, #5, #6, #9, #11, #15, #16, #21);
- **acceptance test runs** on 29/11/2026 (Test Results Report, Section 6).

No written feedback on PA2 was received from the course staff before PA3.

### 2.2 Prioritization method
Each finding has a **severity** (High / Medium / Low, as in the bug tracking of the QA Plan; no Critical findings occurred in this period), the information whether it lies **inside the selected demo scenario** (UC1 and UC2, the library and the study timer), and an **effort estimate** in person-hours (expert judgment and analogy with the Sprint 1 tasks, the method of Project Plan Section 10.1; estimates include tests and review).

The primary **cost** unit of the project is effort in person-hours (`Cost = Effort`), matching the 540 person-hour effort budget and near-zero actual monetary budget defined in Project Plan Section 9. For estimation purposes only, an indicative monetary equivalent is also reported using an **assumed** student-developer rate of **500 TL / person-hour** (`Assumed Cost = Effort × 500 TL/h`), which does not represent an actual cash expenditure.

**Remaining implementation time.** Between PA2 (15/11) and PA3 (29/11) the team had the P3 budget of 140 person-hours (Project Plan Sections 9 and 10.2). Most of it was needed for the Sprint 1 tasks that make the four use cases work (Project Plan Section 11.3). A finding was therefore addressed before PA3 when (1) it lies in one of the four use cases, preferably in the demo scenario, (2) it blocks or falsifies an acceptance criterion or the traceability of PA3, and (3) its effort fits next to the Sprint 1 tasks. Within these, higher severity and lower effort came first.

### 2.3 Findings, effort, and decision
| ID | Finding | Source, date | Severity | In demo scenario | Effort (h) | Assumed Cost (TL) | Decision at PA3 |
| :--- | :--- | :--- | :--- | :--- | ---: | ---: | :--- |
| RF-1 | The UC2 state diagram did not say which pauses increase `pausedCount`; FR-7 counts only automatic pauses. | Design review, 18/11 | Medium | Yes (UC2) | 1 | 500 | **Addressed:** Design Document v1.1 |
| RF-2 | UC1 and UC2 had only class diagrams; the message flow between client, server, and room was not designed, so the socket events could not be traced to the requirements (FR-3 to FR-7). | Design review, 19/11 | Medium | Yes (UC1, UC2) | 3 | 1,500 | **Addressed:** sequence diagrams, v1.2 |
| RF-3 | The UC3 interfaces of PA2 were synchronous and had no persistence; a purchase could not be done in one database transaction (NFR-3). | Implementation of the store (PRs #5, #8); Design Document v1.3, 21/11 | High | No (UC3) | 6 | 3,000 | **Addressed:** store repository, asynchronous methods, purchase transaction; v1.3 |
| RF-4 | The code of UC1 and UC2 differs from the class diagrams: `LibraryRoom` got `takeSeat()`, `setStatus()`, and `getRoomState()` (PR #11) and `releaseSeat()` (PR #15), `RoomObserver` got `receiveChat()`, and there is no separate `RoomSubject` interface; `StudyTimer` got `autoPauseTimer()` and `getSnapshot()`, and the finished session is scored and saved by the socket handler instead of `StudyTimer`. | Review of PRs #11 and #15, 28/11 and 29/11 | Low | Yes (UC1, UC2) | 2 | 1,000 | **Deferred:** Design Document v1.4 points to the source for the exact UC1 and UC2 signatures; the diagram update was planned after PA3 |
| RF-5 | Finishing a session did not release the seat; a failed save could stop the server; `lifetimePoints` did not reach the top bar. | Review of PR #15 and test preparation, 29/11 | High | Yes (UC2) | 2 | 1,000 | **Addressed:** PR #16 |
| RF-6 | After *Start* without a seat, the warning stayed visible after taking a seat (SCR-I1). | AT-2 preparation, 29/11 | Low | Yes (UC2) | 0.5 | 250 | **Addressed:** PR #21 |
| RF-7 | A session under 15 active minutes showed "+0 pts" without the reason (I-AT4-1); AT-4 step 2 failed. | AT-4 run, 29/11 | Low | Yes (UC2 finish) | 1 | 500 | **Addressed:** PR #22, AT-4 retest Pass (PR #24) |
| RF-8 | Every store item of a type shows the same icon (AT3-I2). | AT-3 run, 29/11 | Low | No (UC3) | 2 | 1,000 | **Deferred** (cosmetic, outside the scenario) |
| RF-9 | `404 Not Found` for `/favicon.ico` (AT3-I3). | AT-3 run, 29/11 | Low | No | 0.5 | 250 | **Deferred** (cosmetic) |
| RF-10 | Reconnection with restored seat and timer (FR-15) does not fit into Sprint 1. | Sprint 1 planning | Medium | Yes (UC1, UC2) | 22 (task D-4) | 11,000 | **Deferred** to Sprint 2; at PA3 a dropped connection counts as leaving the library (decision AD-6) |

### 2.4 Summary
| Category | Findings | Effort (person-hours) | Share of P3 budget (140 h) | Share of total budget (540 h) | Assumed Cost (500 TL/h) |
| :--- | :--- | ---: | ---: | ---: | ---: |
| **Addressed before PA3** | RF-1, RF-2, RF-3, RF-5, RF-6, RF-7 (6) | 13.5 | 9.6% | 2.5% | 6,750 TL |
| **Deferred at PA3** | RF-4, RF-8, RF-9, RF-10 (4) | 26.5 | 18.9% | 4.9% | 13,250 TL |
| **Total** | **RF-1 to RF-10 (10)** | **40.0** | **28.6%** | **7.4%** | **20,000 TL** |

- **Addressed before PA3:** RF-1, RF-2, RF-3, RF-5, RF-6, RF-7: **13.5 person-hours** (assumed monetary equivalent: **6,750 TL**; RF-7 includes the PR #22 fix, the AT-4 step 2 retest, and the evidence update in PR #24). Five of the six lie in the demo scenario; RF-3 was addressed because a purchase without a transaction would break NFR-3 in UC3.
- **Deferred:** **26.5 person-hours** (assumed monetary equivalent: **13,250 TL**): RF-4 (2 h, 1,000 TL, documentation only), RF-8 and RF-9 (2.5 h, 1,250 TL, cosmetic, outside the scenario), RF-10 (22 h, 11,000 TL, more than the time left after the Sprint 1 tasks).
- The two findings of severity High (RF-3, RF-5) were both addressed (8 person-hours; 4,000 TL assumed).

## 3. Architecture Update
PA2 described the target architecture in four tiers (Design Document Section 1: client, real-time/WebSocket, application/REST, data) and the module structure of the server; only the points module was implemented. PA3 implements this architecture as **one Node.js process** that serves the REST API, the Socket.io connection, and the built React client on one port, with PostgreSQL as the data tier (Deployment Plan Section 1.3).

**PA2 (implemented part):**
```mermaid
flowchart LR
  PS["PointService<br/>Strategy (UC4)"] --> M["models<br/>User, StudySession"]
  PS --> TP[TierPolicy]
  T["18 unit tests"] -.-> PS
```

**PA3:**
```mermaid
flowchart LR
  subgraph Client["React client (Vite build)"]
    UI["Login, Library, Store pages<br/>SeatGrid, ChatPanel, StudyTimerPanel"]
  end
  subgraph Server["Node.js process, port 3000 (index.ts, app.ts)"]
    REST["Express /api<br/>authRoutes, storeRoutes, requireAuth"]
    SIO["Socket.io<br/>socketAuth (JWT)"]
    LH["libraryHandlers"]
    CH["chatHandlers"]
    TH["timerHandlers"]
    LR["LibraryRoom<br/>Observer (UC1)"]
    ST["StudyTimer<br/>State (UC2)"]
    SS["StoreService, ItemFactory<br/>Factory (UC3)"]
    PS["PointService<br/>Strategy (UC4)"]
    AU["AuthService<br/>bcrypt, JWT"]
    REPO["Repositories<br/>PgUser, PgStore, PgSession"]
  end
  DB[("PostgreSQL")]
  UI -- "HTTP /api" --> REST
  UI -- "WebSocket" --> SIO
  REST --> AU
  REST --> SS
  SIO --> LH --> LR
  SIO --> CH --> LR
  SIO --> TH --> ST
  TH --> PS
  TH -- "setStatus, releaseSeat" --> LR
  AU --> REPO
  SS --> REPO
  TH --> REPO
  REPO --> DB
```

**What was added between PA2 and PA3.**

| Area | PA2 | PA3 |
| :--- | :--- | :--- |
| Server entry point | Not designed in detail | `index.ts` and `app.ts`: REST, Socket.io, and the client build on one port; checks the database at start |
| Authentication | Planned (FR-1, NFR-3) | `auth/`: registration rules, bcrypt hashes, JWT; `requireAuth` for REST; `socketAuth` checks the token of every WebSocket handshake |
| Real-time layer | "Socket.io handlers" (planned) | `sockets/libraryHandlers`, `chatHandlers`, `timerHandlers` with acknowledgements (`{ ok, error }`) |
| UC1 library | Class diagram | `library/`: `LibraryRoom`, `RoomObserver`, `UserClient`, `RoomState`; 24 seats |
| UC2 timer | Class and state diagram | `timer/`: `StudyTimer`, `IdleState`, `RunningState`, `PausedState`; server-authoritative time |
| UC3 store | Class diagram (synchronous) | `store/` and `db/PgStoreRepository`: asynchronous service, purchase in one transaction |
| Data tier | Planned | `db/schema.sql`, `seed.sql`, `scripts/db.js` (`db:init`, `db:seed`, `db:reset`), three repositories |
| Client | Wireframes | React + Vite: Login, Library, Store; top bar with points and tier |

## 4. Architectural and Design Decisions
Decisions made during the implementation, which the PA2 design left open or which changed the PA2 design.

| ID | Decision | Alternatives | Reason |
| :--- | :--- | :--- | :--- |
| AD-1 | One Node.js process for REST, Socket.io, and the built client on one port. | Separate servers for API, WebSocket, and client. | Simple local deployment for the tests and the demo; no CORS settings; one log (Deployment Plan). |
| AD-2 | JWT for REST and for the Socket.io handshake (`auth.token`); a connection without a valid token is refused. | Session cookies; unauthenticated sockets. | NFR-3 and AC-1.11: every WebSocket event belongs to a known user; the same token for both channels. |
| AD-3 | Repository interfaces (`UserRepository`, `StoreRepository`, `SessionRepository`) with PostgreSQL implementations; the services receive them as dependencies. | SQL inside the services. | Domain logic can be unit-tested with fakes; purchases and finished sessions run in one transaction (NFR-3); this changed the UC3 interfaces (RF-3). |
| AD-4 | The server keeps the timer; time comes from an injected clock (`nowMs`). The client sends only control events. | Client measures the time. | NFR-2 and risk R4 (no client-side duration or points); deterministic tests. |
| AD-5 | 24 seats numbered 1-24 (6 tables of 4); one observer per user (a new tab replaces the old one); rejected requests return an error code (`SEAT_OCCUPIED`, `INVALID_SEAT`, `NOT_IN_LIBRARY`) and push nothing. | Free seat count; several observers per user. | FR-3, FR-4; the wireframe shows 6 × 4 seats; clear feedback for the client without useless broadcasts. |
| AD-6 | At PA3 a dropped connection counts as leaving the library (AC-1.8). | Keep the seat for a while (FR-15). | FR-15 was planned for Sprint 2 (RF-10); this keeps the room consistent for the other users. |
| AD-7 | The 140-character and emoji checks are in `chatHandlers`; `LibraryRoom.receiveMessage()` only broadcasts. | Checks inside `LibraryRoom`. | The room stays a pure subject; input validation stays at the boundary (NFR-3). |
| AD-8 | Use cases are connected through two hooks of the room: the timer calls `setStatus()` (AVAILABLE / STUDYING / IDLE (PAUSED)) and `releaseSeat()` after finishing. | The timer pushes its own room events. | One source of truth for `room:state`; Design Document 3.2 step 6 (RF-5). |
| AD-9 | Points as in PA2: FR-8 rule in `StandardPointStrategy`; `DailyCapPointStrategy` exists but is disabled; tier derived from lifetime points, never stored. | Store the tier; enable the cap. | Exactly FR-8 and FR-9; purchases lower the balance but never the tier. |

## 5. Design Patterns
| Use case | Pattern in PA2 | At PA3 | Change |
| :--- | :--- | :--- | :--- |
| UC1 | Observer: `LibraryRoom` (subject), `UserClient` (observer) | Implemented | **Modified:** no separate `RoomSubject` interface (the concrete `LibraryRoom` is the subject); `RoomObserver` has `update(roomState)` and `receiveChat(bubble)`; the subject also has `takeSeat()`, `setStatus()`, `releaseSeat()` (RF-4) |
| UC2 | State: `StudyTimer` (context), `IdleState`, `RunningState`, `PausedState` | Implemented; the pattern itself as designed | Illegal actions are ignored by the state objects; `StudyTimer` got `autoPauseTimer()` and `getSnapshot()` (the state sent as `timer:state`); scoring and saving a finished session moved from `StudyTimer` to `timerHandlers` (RF-4) |
| UC3 | Factory: `ItemFactory` creates `FurnitureItem` and `ClothingItem` | Implemented | **Modified:** `StoreService` is asynchronous and uses a `StoreRepository`; `canPurchase()` returns the reason of a refusal (RF-3) |
| UC4 | Strategy: `PointCalculationStrategy`, `StandardPointStrategy` | Implemented in PA2, unchanged | - |
| All | - | **New: Repository** | Interfaces between the domain and PostgreSQL (AD-3); used with dependency injection so that the tests use fakes |

## 6. Effect on Quality Factors, Metrics, Requirements, and Test Cases
### 6.1 Quality factors and metrics (QA Plan, Section 2)
| Quality factor | Metric and target | PA2 | PA3 evidence |
| :--- | :--- | :--- | :--- |
| 1. Performance (NFR-1) | ≥ 95 % of room broadcasts < 200 ms | Not measurable (no real-time code) | AT-1: ten samples between three clients, all ≤ 200 ms (1-3 ms between A and B; 20 ms and 6 ms from C's clock). Load test with 50 clients not done yet (P5). |
| 2. Reliability (NFR-2) | ≤ 5 s study time lost per disconnect; reconnection < 30 s | - | Timer kept on the server (AD-4), so the client cannot lose or fake time. Reconnection with restored seat not implemented at PA3 (RF-10, AD-6). |
| 3. Security & Data Integrity (NFR-3) | 100 % salted hashes; 100 % authenticated endpoints; 0 inconsistent balances | Points rule only | bcrypt hashes, JWT on REST and WebSocket (AD-2); purchase and session save in one transaction (AD-3); AT-1 step 12: `<script>` shown as plain text; AT-3: balance and inventory consistent after each purchase. |
| 4. Usability (NFR-6) | ≥ 80 % first-time task completion | - | Not measured yet (usability test planned in P5). |

### 6.2 Requirements
- **Implemented and accepted at PA3:** FR-1, FR-3, FR-4, FR-5 (UC1), FR-6, FR-7 (UC2), FR-9, FR-10 (UC3), FR-8 (UC4), and saving finished sessions (FR-16, server side).
- **Clarified, not changed:** FR-7 (only automatic pauses increase `pausedCount`, RF-1).
- **Deferred:** FR-15 (RF-10). No requirement was added or removed.

### 6.3 Acceptance criteria and test cases
- PA3 added the acceptance criteria AC-1.x to AC-4.x and the acceptance tests AT-1 to AT-4 (one per use case), which refine the test cases of the QA Plan for the four use cases.
- AC-1.8 (the seat becomes empty for the others when a user leaves) is checked with the leave action in AT-1 step 14; because of AD-6, a dropped connection behaves the same way at PA3.
- The QA Plan test case TC-04 (points) was implemented as automated tests through `PointService` (PR #9).

## 7. Traceability
| Use case | Requirements | Design (Design Document) | Implementation (`server/src`, `client/src`) | Acceptance | Automated tests (`server/tests`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| UC1 | FR-3, FR-4, FR-5, NFR-1, NFR-3 | 3.1: Observer class diagram, sequence diagram (v1.2) | `library/`, `sockets/libraryHandlers.ts`, `sockets/chatHandlers.ts`, `sockets/socketAuth.ts`; `SeatGrid`, `ChatPanel` | AC-1.1 to AC-1.11, AT-1 (15/15 Pass) | `library/` |
| UC2 | FR-6, FR-7, FR-16, NFR-2, NFR-8 | 3.2: State class diagram, sequence diagram (v1.2), state diagram (v1.1) | `timer/`, `sockets/timerHandlers.ts`; `StudyTimerPanel` | AC-2.1 to AC-2.10, AT-2 (12/12 Pass) | `timer/` |
| UC3 | FR-9, FR-10, NFR-3 | 3.3: Factory class diagram and interfaces (v1.3) | `store/`, `db/PgStoreRepository.ts`, `routes/storeRoutes.ts`; Store page | AC-3.1 to AC-3.9, AT-3 (10/10 Pass) | `store/`, `routes/`, `db/storeRepository.test.ts`, `db/storeRepository.db.test.ts` |
| UC4 | FR-8, FR-9, FR-16, NFR-2, NFR-8 | 3.4: Strategy class diagram | `points/`, `db/PgSessionRepository.ts` | AC-4.1 to AC-4.8, AT-4 (Pass after the retest of step 2) | `points/`, `db/sessionRepository.test.ts`, `db/sessionRepository.db.test.ts` |

The complete requirement-to-test table is Appendix A of the Acceptance Tests and Criteria document (PA3).

**How the traceability was maintained between PA2 and PA3.**
- Every design change has a row in the change record of the Design Document (v1.1-v1.4) with the section and the reason.
- Pull request titles and commit messages name the task and the requirements (for example "Task 19 (part 1): buy items in one transaction … (FR-9, FR-10)").
- The acceptance criteria name the requirement and the Design Document section they check; the test results name the commit that was tested.
- Version 1.4 of the Design Document marks the status of every module as implemented and points to the source for the exact UC1 and UC2 signatures (RF-4).

## 8. Testing and Bug Fixing
**Automated tests.**

| | PA2 (`4c61834`) | PA3 (`fe2a050`) |
| :--- | :--- | :--- |
| Server tests (Jest) | 18 passed (points) | 176 passed, 16 skipped (the 16 need a real PostgreSQL) |
| Client tests (Vitest) | - | 20 passed |

**Acceptance tests (29/11/2026, Test Results Report).** AT-1 15/15 Pass, AT-2 12/12 Pass, AT-3 10/10 Pass, AT-4 Fail in the first run (step 2, I-AT4-1), Pass after the fix.

**Bugs found and fixed between PA2 and PA3.**

| ID | Bug | Found by | Fix | Verification |
| :--- | :--- | :--- | :--- | :--- |
| RF-5 | Seat not released after finishing; failed save could stop the server; `lifetimePoints` missing in the top bar | Review of PR #15 | PR #16 (Nadide Zeynep Dedeoğlu) | Reviewed and tested by Işıkalp Karakaş (AC-2.8); AT-2 Pass |
| SCR-I1 (RF-6) | Seat warning stayed after taking a seat | AT-2 preparation | PR #21 (`8895433`) | AT-2 step 2 on `da69d63`: Pass |
| I-AT4-1 (RF-7) | No reason shown for "+0 pts" under 15 active minutes | AT-4 run | PR #22 | AT-4 step 2 retest: Pass (PR #24) |
| AT3-I2 (RF-8) | Same icon for every item of a type | AT-3 run | Deferred | - |
| AT3-I3 (RF-9) | Missing favicon | AT-3 run | Deferred | - |

## 9. Open Points at PA3
| Item | Status at PA3 |
| :--- | :--- |
| RF-4: the UC1 and UC2 class diagrams do not show the methods added during the implementation (`takeSeat()`, `setStatus()`, `releaseSeat()`, `getRoomState()`, `receiveChat()`, `autoPauseTimer()`, `getSnapshot()`) | Deferred; the code is the reference |
| RF-8, RF-9 | Deferred (cosmetic) |
| RF-10: FR-15 reconnection | Deferred to Sprint 2 |
| Load test (NFR-1 with 50 clients), usability test (NFR-6) | Planned for P5 |
| Process: several pull requests were merged without a recorded GitHub review (Project Plan Section 11.5 asks for one review); reviews were partly done in the messaging group | Lesson for the next sprint |

## 10. Task Matrix and Contributors
| Section | Responsible | Contribution |
| :--- | :--- | :--- |
| 1, 3-9 | Delfin Kütükçü | Delta analysis from the Git history, the change records, and the PA3 documents |
| 2 (effort and cost) | Nadide Zeynep Dedeoğlu | Verified RF-1 to RF-10 effort estimates (updated RF-7 to 1 h), aligned P3 capacity to 140 person-hours, added cost model (`Cost = Effort` with 500 TL/h assumed rate) and Section 2.4 totals |
| 2.3 (RF-1 to RF-4), 7 (traceability check) | Işıkalp Karakaş | Checked the reasons of RF-1 to RF-4 against the Design Document change record (v1.1-v1.4) and PRs #11 and #15; corrected RF-2 and RF-4; checked the Section 7 table against the PA3 Acceptance Tests (requirements per test, AC ranges, test files) |

**Contributors:** Delfin Kütükçü, Işıkalp Karakaş, Nadide Zeynep Dedeoğlu

| Version | Date | Description | Author |
| :--- | :--- | :--- | :--- |
| 0.1 | 01/12/2026 | First draft (described a change made after PA3; replaced) | Delfin Kütükçü |
| 0.2 | 02/12/2026 | Rewritten for the delta between PA2 and PA3, as clarified by the instructor | Delfin Kütükçü |
| 0.3 | 02/12/2026 | Section 2.3 (RF-2, RF-4) and Section 7 checked against PA3 and corrected; Task Matrix and Contributors updated | Işıkalp Karakaş |
| 0.4 | 02/12/2026 | Section 2: cost model (`Cost = Effort`, assumed 500 TL/h), RF-7 effort 1 h, P3 capacity 140 person-hours, Section 2.4 totals | Nadide Zeynep Dedeoğlu |
| 0.5 | 02/12/2026 | Consistency after 0.3 and 0.4: RF-4 in Sections 5 and 9, Contributors | Delfin Kütükçü |
| 1.0 | 02/12/2026 | Final version for the demo | Delfin Kütükçü |
