# CR-001: Demo Moved to 5 December 2026, Sprint 2 Scope Frozen

**BIL 481 Software Engineering - Project Demo (Fall 2026)**  
**Group:** DINC | **Change ID:** CR-001 | **Requested:** 01/12/2026 | **Status:** Accepted (see Section 5)  
**Process:** Project Plan, Section 8 (Change Management Plan) | **Requested by:** Delfin Kütükçü (Project Manager)

## Table of Contents
1. [Request](#1-request)
2. [Proposed Change](#2-proposed-change)
3. [Impact Analysis](#3-impact-analysis)
4. [Effect on Requirements, Risks, and Documents](#4-effect-on-requirements-risks-and-documents)
5. [Decision](#5-decision)
6. [Task Matrix and Contributors](#6-task-matrix-and-contributors)

## 1. Request
**Trigger.** The course announcement "Project Demo Guidelines" (Dr. Çiğdem Avcı) sets the demo submission date to **5 December 2026**. The demo is a pre-recorded video of 15 minutes; every team member must take an active part; the link is e-mailed to the instructor and the teaching assistant.

The baseline (Project Plan, Section 4) planned the demo for 25-27 December 2026, after P5 (testing) and P6 (deployment and final documents). The demo also asks for artifacts that the baseline did not plan for P4: a high-level architecture in UML, a UML Deployment Diagram, a quality table that links quality factors to test cases, a prioritization of review findings with effort and cost estimates, and a new document, the **Delta Design & Implementation Report**.

**Affected baseline items:** Project Plan Section 4 (timeline), Section 6 (risks), Section 10.4 (tasks of P4).

## 2. Proposed Change
1. **Timeline.** The demo deliverable moves from 25-27 December to **5 December 2026**. P4 (Sprint 2, 30 November - 5 December) is used for demo preparation and for the reconnection feature (FR-15), which is part of the demo scenario.
2. **Scope freeze.** The Sprint 2 features that are not part of the demo scenario are **postponed** to a backlog after the demo. No requirement is removed and no priority changes.
3. **Demo scenario.** One designed scenario is run in the video: Use Case 1 (Interact in Library) and Use Case 2 (Manage Study Timer), including a dropped connection and reconnection (FR-15).
4. **Plan after the demo.** P5 and P6 are re-planned after the demo, depending on the course schedule.

## 3. Impact Analysis
### 3.1 Available capacity
The baseline plans about 11 hours per member per week (Project Plan, Risk R9). From 1 to 5 December (about 4/7 of a week) the team has about **5 × 11 h × 4/7 ≈ 31 person-hours**.

### 3.2 Effort of the postponed features
Remaining effort, derived from the task estimates in Project Plan Section 10.4 (they include unit tests and review). Parts that are already implemented are subtracted.

| Feature | Priority | Baseline task | Remaining effort (h) |
| :--- | :--- | :--- | :--- |
| Apartment decorator (FR-11), incl. layout table and API | M | N-3 (28 h) + share of I-3 | 33 |
| Dashboard weekly chart (FR-12), incl. weekly query | M | Z-2 (18 h) | 18 |
| Session history UI (FR-16), incl. `GET /api/sessions` | M | Z-4 (12 h) + share of I-5 | 15 |
| Leaderboard (FR-13) | S | C-4 (14 h) | 14 |
| Avatar outfits (FR-2) | S | share of N-2 (22 h; library UI done) | 10 |
| Weekly habit report and Gemini insight (FR-14) | S | Z-3 (26 h) | 26 |
| Account deletion with data (NFR-4) | - | share of I-2 | 5 |
| **Total** | | | **121** (M only: 66) |

Even the M-priority features alone (66 h) need about twice the available capacity.

### 3.3 Effort of the demo work
Estimates by the Project Manager, to be confirmed by the owners.

| Work item | Owner | Effort (h) |
| :--- | :--- | :--- |
| High-level architecture (UML) | Nildeniz Efe | 3 |
| UML Deployment Diagram, UC3 sequence diagram, test-case column of the quality table, verification column of the bug table | Çınar Aktaş | 7 |
| Effort and cost estimation for the prioritization of review findings | Nadide Zeynep Dedeoğlu | 3 |
| UC1/UC2 diagrams and Acceptance Tests updated for FR-15 (done on 01/12/2026) | Işıkalp Karakaş | 3 |
| CR-001 and Delta Design & Implementation Report | Delfin Kütükçü | 6 |
| Video script | Delfin Kütükçü | 3 |
| Rehearsal (5 × 1 h) and recording (5 × 1.5 h) | All | 12.5 |
| Editing and submission | Delfin Kütükçü | 3 |
| **Total** | | **40.5** |

The reconnection feature (FR-15, task D-4, 22 h in the baseline) was implemented on 01/12/2026 inside its planned P4 budget (PR #28).

### 3.4 Check against the rule of Section 8
"A change that adds effort is accepted only if the same amount of effort is removed elsewhere." The demo work adds about 40.5 h to P4; postponing the features of Section 3.2 removes about 121 h from P4. The rule is met. The demo work is still above the capacity of Section 3.1 by about 10 h, so the team members expect a few extra hours in this week (Risk R10).

## 4. Effect on Requirements, Risks, and Documents
**Requirements.** No requirement is added, removed, or re-prioritized. FR-2, FR-11, FR-12, FR-13, FR-14, the history UI of FR-16, and the account deletion of NFR-4 stay in the backlog with the estimates of Section 3.2 and are shown in the demo as planned work. FR-15 is implemented; with it, acceptance criterion AC-1.8 was updated (Acceptance Tests and Criteria, version 1.0).

**Risks.**

| ID | Effect |
| :--- | :--- |
| R3 Scope creep | Controlled by this change: no new feature work until the demo. |
| R6 Member unavailable | Higher: every member must appear in the video. Mitigation: each member records their part separately if needed; the recording day (4 December) is agreed in advance. |
| R9 Schedule pressure | Occurred. The planned response was applied: S-priority requirements are postponed first, then the M-priority features that are not in the demo scenario. |
| **R10 (new)** | Demo deadline: the demo work (about 40.5 h) is above the capacity of the week (about 31 h). Likelihood / Impact: High / Medium. Mitigation: fixed daily plan (diagrams 2 Dec, reports 3 Dec, recording 4 Dec, editing 5 Dec); only demo work is done until 5 December. Owner: Delfin Kütükçü. |

**Documents updated by this change.**
- Project Plan, Section 8: change log row CR-001 (added on 01/12/2026 in commit `7dccfde`; on 05/12/2026 the PA folders were reset to the documents as submitted, as the course requires, so the row is kept in the commit history and this document is the record of the change).
- This document (`docs/Demo-05-12-2026/CR-001-Demo-Date-and-Scope.md`).
- The Delta Design & Implementation Report refers to this change for the selection of improvements.

## 5. Decision
| Item | Value |
| :--- | :--- |
| Decision | **Accepted** |
| Date | 01/12/2026 |
| Decided by | The group, by consensus: proposed by the Project Manager in the messaging group on 01/12/2026; all five members agreed |
| Recorded in | Project Plan Section 8 change log; the pull request that adds this document (label `change-request`; GitHub Issues are disabled in the group repository, so the pull request takes the place of the issue of step 1); minutes of the next meeting |

## 6. Task Matrix and Contributors
| Section | Responsible | Contribution |
| :--- | :--- | :--- |
| 1-5 | Delfin Kütükçü | Request, impact analysis, decision record |

**Contributors:** Delfin Kütükçü
