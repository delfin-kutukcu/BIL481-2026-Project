# Quality Table, Bug Verification, and UC3 Sequence Diagram

**BIL 481 Software Engineering - Project Demo (Fall 2026)**  
**Group:** DINC | **Date:** 03/12/2026 | **Code state:** PA3 submission (`fe2a050`, tag `PA3-submission`)

This document collects the demo artifacts that extend the PA-2 and PA-3 documents. The submitted documents in `docs/PA-2-15-11-2026/` and `docs/PA-3-29-11-2026/` are not changed; this document adds the new columns and the new diagram next to them.

## Table of Contents
1. [Quality Factors Linked to Test Cases](#1-quality-factors-linked-to-test-cases)
2. [Bug Table with Verification Results](#2-bug-table-with-verification-results)
3. [UC3 Sequence Diagram](#3-uc3-sequence-diagram)
4. [UML Deployment Diagram](#4-uml-deployment-diagram)
5. [Task Matrix and Contributors](#5-task-matrix-and-contributors)

## 1. Quality Factors Linked to Test Cases
Source: Quality Assurance Plan (PA-2), Section 2. The column **Test case** is new; the test cases are those of Section 3 of the same plan.

| Quality Factor | Related Requirement | Target Threshold (Pass Criteria) | Measurement Method | Test case |
| :--- | :--- | :--- | :--- | :--- |
| **1. Performance (Time Behavior)** | `NFR-1` | ≥ 95% of messages delivered in < 200 ms with up to 50 concurrent users | Automated load testing via Artillery / k6 measuring round-trip and broadcast timestamps | `TC-02`, `TC-07`, `TC-09` |
| **2. Reliability & Fault Tolerance** | `NFR-2` | Data loss ≤ 5 s per disconnect; automatic reconnection in < 30 s with ≥ 90% (9/10) success rate | Simulated network throttling/disconnection tests in Chrome DevTools and automated socket drop scripts | `TC-10` (FR-15; implemented after PA3, not part of the demo) |
| **3. Security & Data Integrity** | `NFR-3` | 100% salted password hashing and HTTPS/WSS transport; 100% authenticated socket connections; 0 negative-balance or duplicate-item race conditions | Static code review, Supertest unauthorized-access probes, and concurrent PostgreSQL transaction tests | `TC-01`, `TC-05`, `TC-07` |
| **4. Usability (Operability)** | `NFR-6` | ≥ 80% of test participants (n ≥ 8 students) complete the onboarding workflow in < 3 minutes | Moderated usability testing sessions with stopwatch timing and post-task observation logs | No numbered test case yet (moderated usability sessions, planned) |

The full metric definitions are in the Quality Assurance Plan, Section 2.

## 2. Bug Table with Verification Results
Source: Test Results Report (PA-3), Section 6. The column **Verification result** is new.

| ID | Test / step | Severity | What happened | Status in the Test Results Report | Verification result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| I-AT4-1 | AT-4 / 2 | `severity: low` | The result of a session under 15 active minutes shows "+0 pts" without the note that at least 15 active minutes are needed | Fixed in PR #22 (`7c25e4f`) | Pass: AT-4 step 2 retested on `7c25e4f` (29/11/2026), note R-1 |
| AT3-I2 | AT-3 / 1 | Minor | Every furniture card shows the same chair icon and every clothing card the same shirt icon | To be opened | Not verified yet (open) |
| AT3-I3 | AT-3 (browser check) | Minor | The browser console shows `404 Not Found` for `/favicon.ico` | To be opened | Not verified yet (open) |
| SCR-I1 | AT-2 / 2 | Minor | After Start without a seat, "Please take a seat in the library first." stays visible after the user takes a seat | Fixed in PR #21 (`8895433`) | Pass: checked in AT-2 step 2 on `da69d63` |

Cause and proposed solution of each issue are in the Test Results Report, Section 6.

## 3. UC3 Sequence Diagram
Use Case 3 (Buy an Item from the Store, FR-9 and FR-10) with the Factory pattern, as implemented in the PA3 code (`storeRoutes`, `StoreService`, `ItemFactory`, `StoreRepository`).

<img src="diagrams/uc3_sequence.png" alt="Use Case 3 sequence diagram" width="700">

Mermaid source: [`diagrams/uc3_sequence.mmd`](diagrams/uc3_sequence.mmd). To regenerate:

```
mmdc -i diagrams/uc3_sequence.mmd -o diagrams/uc3_sequence.png -w 1100 -s 2
```

## 4. UML Deployment Diagram
Deployment of the demo: one laptop runs PostgreSQL and the Node.js server on port 3000; the React client runs in Chrome.

<img src="diagrams/deployment_PA3.png" alt="UML deployment diagram" width="800">

SVG version: [`diagrams/deployment_PA3.svg`](diagrams/deployment_PA3.svg).

## 5. Task Matrix and Contributors
| Section | Responsible | Contribution |
| :--- | :--- | :--- |
| 1 | Çınar Aktaş | Test case column of the quality table |
| 2 | Çınar Aktaş | Verification column of the bug table |
| 3 | Çınar Aktaş | UC3 sequence diagram |
| 4 | Çınar Aktaş | UML deployment diagram |
| Document | Delfin Kütükçü | Moved the tables into the demo folder |

**Contributors:** Çınar Aktaş, Delfin Kütükçü
