# High-Level Architecture at PA3 (UML Component Diagram)

**BIL 481 Software Engineering - Project Demo (Fall 2026)**  
**Group:** DINC | **Version:** 1.0 · 02/12/2026 | **State shown:** tag [`PA3-submission`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission) (29/11/2026)  
**Prepared by:** Nildeniz Efe

## Table of Contents
1. [Purpose](#1-purpose)
2. [Diagram](#2-diagram)
3. [Tiers and Components](#3-tiers-and-components)
4. [Interfaces](#4-interfaces)
5. [From the PA2 Architecture to PA3](#5-from-the-pa2-architecture-to-pa3)
6. [Task Matrix and Contributors](#6-task-matrix-and-contributors)

## 1. Purpose
The demo asks for the high-level architecture of the project in UML (CR-001, Section 1). This document shows the architecture **as submitted for PA3** in a UML 2 component diagram: the components of the client and the server, the interfaces between them, and the dependencies between the components. Every component and every dependency is taken from the code of the tag `PA3-submission` (the imports of each file); later changes on `main`, such as the reconnection feature (FR-15), are not shown.

The diagram uses the four tiers of the PA2 Design Document (Section 1, System Architecture): Client, Real-Time / WebSocket, Application & REST API, and Data. The Delta Design & Implementation Report (Section 3) shows the same structure as a flowchart.

## 2. Diagram
![High-level architecture of StudyLoft at PA3, UML 2 component diagram](diagrams/architecture_PA3.svg)

File: [`diagrams/architecture_PA3.svg`](diagrams/architecture_PA3.svg) (vector image; it opens in any browser and can be edited as text).

**Notation (UML 2).** A rectangle with the component icon is a component. A ball on a stem is an interface that the component **provides**; a half circle (socket) on a line is an interface that a component **requires**, and the line joins it to the provider (assembly connector). A dashed arrow is a dependency: the component calls operations of the other component; the label names the operations. A folder is a package (here: a tier), and the dashed rectangle is the server subsystem, which runs as one Node.js process.

## 3. Tiers and Components

| Tier | Component | Code at PA3 | Design pattern / use case | Requirements |
| :--- | :--- | :--- | :--- | :--- |
| Client | Pages and UI | [`client/src/pages/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/client/src/pages), [`client/src/components/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/client/src/components) | – | FR-1, FR-3 to FR-7, FR-9, FR-10; NFR-6, NFR-7 |
| Client | api.ts | `client/src/api.ts` | – | FR-1, FR-10 |
| Client | AuthContext | `client/src/auth/AuthContext.tsx` | – | FR-1, NFR-3 |
| Client | SocketContext | `client/src/SocketContext.tsx`, `client/src/library/useLibraryRoom.ts` | – | FR-3 to FR-7, NFR-1 |
| Application & REST API (interface) | Static client | `server/src/app.ts` (`express.static`, `GET /health`) | – | Deployment Plan, Section 1.3 |
| Application & REST API (interface) | REST API | [`server/src/routes/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/server/src/routes): `apiRouter`, `authRoutes`, `storeRoutes`, `requireAuth` | – | FR-1, FR-10, NFR-3 |
| Real-Time / WebSocket | socketAuth | `server/src/sockets/socketAuth.ts` | – | NFR-3 |
| Real-Time / WebSocket | libraryHandlers | `server/src/sockets/libraryHandlers.ts` | Observer (UC1) | FR-3, FR-4 |
| Real-Time / WebSocket | chatHandlers | `server/src/sockets/chatHandlers.ts` | Observer (UC1) | FR-5, NFR-3 |
| Real-Time / WebSocket | timerHandlers | `server/src/sockets/timerHandlers.ts` | State (UC2), Strategy (UC4) | FR-6, FR-7, FR-8, FR-16, NFR-2 |
| Application & REST API (domain) | StoreService | [`server/src/store/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/server/src/store) | **Factory (UC3)** | FR-9, FR-10 |
| Application & REST API (domain) | AuthService | [`server/src/auth/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/server/src/auth) | – | FR-1, NFR-3 |
| Application & REST API (domain) | LibraryRoom | [`server/src/library/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/server/src/library) | **Observer (UC1)** | FR-3, FR-4, FR-5, NFR-1 |
| Application & REST API (domain) | StudyTimer | [`server/src/timer/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/server/src/timer) | **State (UC2)** | FR-6, FR-7, NFR-2 |
| Application & REST API (domain) | PointService | [`server/src/points/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/server/src/points) | **Strategy (UC4)** | FR-8, FR-9 |
| Data (access) | PgStoreRepository, PgUserRepository, PgSessionRepository | [`server/src/db/`](https://github.com/delfin-kutukcu/BIL481-2026-Project/tree/PA3-submission/server/src/db) | Repository (behind interfaces) | FR-1, FR-10, FR-16; NFR-3 |
| Data (database) | PostgreSQL | `server/src/db/schema.sql`, `seed.sql` | – | FR-10, FR-16 |

The design patterns, use cases, and requirements are those of the PA2 Design Document (Section 3) and of the traceability matrix of the PA3 Acceptance Tests (Appendix A).

## 4. Interfaces

| Interface | Provided by | Required by | Content |
| :--- | :--- | :--- | :--- |
| GET / | Static client | Browser (Pages and UI) | the built React client (`client/dist`) |
| REST /api (HTTP, JSON) | REST API | api.ts | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/store/items`, `/api/store/buy`, `/api/inventory`; a Bearer token is required except for register and login |
| WebSocket events (Socket.io) | socketAuth and the handlers | SocketContext | in: `library:join`, `library:leave`, `seat:take`, `chat:message`, `chat:emoji`, `timer:start`, `timer:pause`, `timer:autoPause`, `timer:resume`, `timer:finish`; out (pushed by the server): `room:state`, `chat:new`, `timer:state`, `session:result` |
| UserRepository, StoreRepository, SessionRepository | the three `Pg…Repository` classes | AuthService, StoreService, timerHandlers | TypeScript interfaces in `server/src/db/`; the services do not depend on PostgreSQL, so the unit tests use in-memory fakes |
| SQL (pg) | PostgreSQL | the three repositories | parameterized queries; the purchase runs in one transaction with a row lock |

## 5. From the PA2 Architecture to PA3
| Point | PA2 Design Document (15/11/2026) | PA3 (29/11/2026) |
| :--- | :--- | :--- |
| Process structure | Real-Time / WebSocket tier as a dedicated Node.js server next to the REST tier | One Node.js process on port 3000 for the REST API, Socket.io, and the built client (`index.ts`, `app.ts`) |
| Implemented tiers | only the points module (UC4) | all four tiers, for the four use cases |
| Data access | not designed | repositories behind interfaces, so that the domain classes do not depend on the database |
| Gemini API (FR-14) and automatic recovery of seat and timer after a lost connection (FR-15) | shown in the architecture | not part of PA3 (Sprint 2) |

## 6. Task Matrix and Contributors

| Section | Responsible Team Member | Contribution |
| :--- | :--- | :--- |
| 1 to 5, diagram (SVG) | Nildeniz Efe | Component diagram from the code of tag `PA3-submission`; component, interface, and requirement tables |

**Contributors:** Nildeniz Efe
