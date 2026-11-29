# StudyLoft – Deployment Plan

**BIL 481 Software Engineering - Project Assignment 3 (Fall 2026)**  
**Group:** DİNÇ  
**Version 1.0 · 29/11/2026**

## Contributors
- Çınar Aktaş (owner, C-5)
- Işıkalp Karakaş
- Nildeniz Efe

## Table of Contents
1. [Task Matrix (Contribution Table)](#task-matrix-contribution-table)
2. [Change Record](#change-record)
3. [1. Deployment Overview](#1-deployment-overview)
4. [2. Deployment Process](#2-deployment-process)
5. [3. Configuration Plan](#3-configuration-plan)
6. [4. Verify the Deployment](#4-verify-the-deployment)
7. [5. Troubleshooting](#5-troubleshooting)
8. [6. Updating and Rollback](#6-updating-and-rollback)
9. [7. Security Notes](#7-security-notes)
10. [8. Logs and Outputs](#8-logs-and-outputs)

## Task Matrix (Contribution Table)

| Document Section | Responsible Team Member(s) | Contribution |
| :--- | :--- | :--- |
| 1.1 Purpose and scope, 1.2 Requirements | Çınar Aktaş | Scope of the plan, required software and versions |
| 1.3 Approach, tools, and environment | Nildeniz Efe | Deployment approach (one server for API, WebSocket, and client), tools, demo environment |
| 2.1 Get the code, 2.3 Run the server, 2.4 Run the client | Çınar Aktaş | Step-by-step process and commands |
| 2.2 Database setup | Işıkalp Karakaş | PostgreSQL user, database, `db:init` / `db:seed` / `db:reset` (scripts in `server/scripts/db.js`) |
| 3.1 Environment variables | Işıkalp Karakaş | `server/.env` settings |
| 3.2 to 3.5 Final configuration, files, scripts, changes made during deployment | Nildeniz Efe | Final configuration of the demo build; server entry point (`server/src/app.ts`, `server/src/index.ts`) and build/start scripts |
| 4. Verify, 5. Troubleshooting, 6. Updating and rollback, 7. Security notes | Çınar Aktaş | Checks after deployment, common errors, update and rollback steps |
| 8. Logs and Outputs | Nildeniz Efe | Log of a reference deployment from a clean clone |
| Structure (Contributors, Table of Contents, Task Matrix, Change Record) | Nildeniz Efe | Required parts of every PA3 document |

## Change Record

| Version | Date | Updated Section | Description of Changes | Updated By |
| :--- | :--- | :--- | :--- | :--- |
| 0.1 | 29/11/2026 | Initial Document | Requirements, database, environment, run, verify, troubleshooting, update, security | Çınar Aktaş, Işıkalp Karakaş |
| 0.2 | 29/11/2026 | 2.3, 2.4, 3.1 | Aligned with the server entry point of `main` (`npm run build`, `npm start`, client served by the server) | Çınar Aktaş |
| 1.0 | 29/11/2026 | All | Structure of the PA3 deliverable: Deployment Overview, Deployment Process, Configuration Plan, Logs and Outputs; Contributors, Table of Contents, Task Matrix, Change Record | Nildeniz Efe |

---

## 1. Deployment Overview

### 1.1 Purpose and scope

This plan explains how to install, configure and run the StudyLoft server on a clean machine, and how to check that it works. StudyLoft is a Node.js/Express + Socket.io server (TypeScript) with a PostgreSQL database and a React client.

### 1.2 Requirements

| Item | Version | Why |
| --- | --- | --- |
| Node.js | 20.12 or newer | `scripts/db.js` reads `.env` with `process.loadEnvFile` |
| npm | comes with Node.js | installs dependencies |
| PostgreSQL | 14 or newer | stores users, items, inventory and study sessions |
| Git | any recent | gets the code |
| Browser | current Chrome, Firefox or Edge | runs the client (NFR-7) |

### 1.3 Approach, tools, and environment

**Approach.** For the demo, StudyLoft runs as one local deployment on a team member's laptop. A single Node.js process carries the REST API (`/api`), the Socket.io connection (library, chat, timer), the health check (`/health`), and the built React client, so the whole application has one address, `http://localhost:3000`. The client is built once into `client/dist/` and served by the server; no separate web server and no CORS setting are needed. The data is in a local PostgreSQL database. No cloud service is used, so the deployment has no cost (Project Definition, Budget).

```text
Browser (Chrome) ──HTTP /api──┐
                 ──WebSocket──┼──> Node.js server :3000 ──SQL──> PostgreSQL :5432
                 ──GET /──────┘    (Express + Socket.io,          (users, study_sessions,
                                    serves client/dist)            items, inventory)
```

**Tools.**

| Tool | Used for |
| :--- | :--- |
| Git and GitHub | getting the tested version of `main` |
| npm | installing dependencies and running the scripts of Section 3.4 |
| TypeScript compiler (`tsc`) | building the server into `server/dist/` |
| Vite | building the client into `client/dist/` (and the development server, Section 2.4 B) |
| PostgreSQL, `psql` or DBeaver | database, and the SQL checks of the acceptance tests |
| Jest and Vitest | automated tests before every deployment |
| `curl` and Chrome DevTools | checking the running server (Section 4) |

**Environment.**

| Environment | Machine | Use |
| :--- | :--- | :--- |
| Development | each member's laptop, `npm run dev` for server and client (Vite on port 5173) | writing and testing code |
| Reference deployment | Linux x86_64, Node.js 22, PostgreSQL 16, clean clone of `main` (Section 8) | checking that this plan works from a clean machine |
| Demo | a team member's laptop, client built and served by the server on port 3000 | final presentation of the four use cases |

## 2. Deployment Process

### 2.1 Get the code

```bash
git clone https://github.com/delfin-kutukcu/BIL481-2026-Project.git
cd BIL481-2026-Project/server
npm install
```

### 2.2 Database setup  *(owner: Işıkalp Karakaş)*

1. Create a database and a user in PostgreSQL:
   ```sql
   CREATE USER studyloft WITH PASSWORD 'choose-a-password';
   CREATE DATABASE studyloft OWNER studyloft;
   ```
2. Copy the example environment file and edit it (Section 3.1):
   ```bash
   cp .env.example .env
   ```
3. Create the tables and add the store items:
   ```bash
   npm run db:init     # creates tables from src/db/schema.sql (existing tables are kept)
   npm run db:seed     # adds or updates store items from src/db/seed.sql
   ```
   `npm run db:reset` deletes all tables and data and builds them again. It is for development only and is refused when `NODE_ENV=production`.
4. Check: the last line of the command prints `Done. The store has N items.`

### 2.3 Run the server

```bash
cd server
npm test            # all unit tests must pass first
npm run build       # compiles TypeScript to dist/
npm start           # starts the server on PORT
```

`npm run dev` only builds and then starts the server in one step; it does **not** restart on file changes. Stop the server with Ctrl+C and run it again after a change.

At start the server connects to PostgreSQL and checks the `items` table. A correct start prints `[db] connected, store has N items` and `[server] StudyLoft listening on http://localhost:3000`. If the database cannot be reached or `npm run db:init` was not run, the server stops with a clear message instead of failing at the first request.

### 2.4 Run the client

The client is a React + Vite application in `client/`. There are two ways to use it:

**A. One address for the demo (recommended).** Build the client once; the server then serves it:

```bash
cd client
npm install
npm run build       # type check and build into client/dist/
cd ../server
npm start
```

Open `http://localhost:3000`. The server prints `serving the client from ...` when it finds `client/dist`.

**B. Development with Vite.** Start the server, then in a second terminal:

```bash
cd client
npm install
npm run dev         # http://localhost:5173
```

Vite forwards `/api` and `/socket.io` to the server on port 3000, so no CORS setting is needed. If the server runs on another address, create `client/.env` with `VITE_SERVER_URL=http://localhost:4000`.

`npm test` in `client/` runs the client unit tests.

## 3. Configuration Plan

### 3.1 Environment variables  *(owner: Işıkalp Karakaş)*

Put them in `server/.env`. This file is ignored by Git, so passwords are never committed.

| Variable | Example | Meaning |
| --- | --- | --- |
| `DATABASE_URL` | `postgres://studyloft:change-me@localhost:5432/studyloft` | PostgreSQL connection. Special characters in the password must be URL-encoded (`@` → `%40`). |
| `JWT_SECRET` | a long random string | signs login tokens. Required; the server must not start without it. |
| `PORT` | `3000` | port of the HTTP and Socket.io server (optional, default 3000; the address that the Vite dev server forwards to) |
| `NODE_ENV` | `development` or `production` | `production` blocks `db:reset` |
| `CLIENT_DIR` | `../client/dist` | optional; folder of the built client that the server serves (default `client/dist`) |

### 3.2 Final configuration of the demo build

| Setting | Value in the demo | Reason |
| :--- | :--- | :--- |
| Code | `main` at the commit recorded in the Test Results Report | the tested version is the demonstrated version |
| `DATABASE_URL` | local database `studyloft` with its own user (password not written here) | data of the demo |
| `JWT_SECRET` | 64 hexadecimal characters made with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` | the server refuses fewer than 32 characters and the example value of `.env.example` |
| `PORT` | `3000` (default, not set) | the address of the demo and of the Vite proxy |
| `CLIENT_DIR` | not set (default `../client/dist`) | the server serves the built client |
| `NODE_ENV` | `production` | protects the demo data: `npm run db:reset` is refused |
| Client settings | none (`client/.env` not needed) | the client calls the same address as the page |
| Database | 4 tables `users`, `study_sessions`, `items`, `inventory` from `schema.sql`; 8 store items from `seed.sql` | Design Document 2.2 |
| Ports | 3000 (HTTP and WebSocket), 5432 (PostgreSQL, local only); 5173 only in development | |

### 3.3 Configuration files in the repository

| File | Content |
| :--- | :--- |
| `server/.env.example` | template of `server/.env` (`DATABASE_URL`, `JWT_SECRET`) |
| `server/tsconfig.json` | TypeScript settings for the source and the tests (used by the type check and Jest) |
| `server/tsconfig.build.json` | build settings: only `src/` is compiled, into `dist/` (so `dist/index.js` is the entry point) |
| `server/jest.config.js` | Jest with `ts-jest`, tests in `server/tests/` |
| `server/src/db/schema.sql`, `seed.sql` | tables and the eight store items |
| `client/vite.config.ts` | development port 5173 and the proxy of `/api` and `/socket.io` to the server |
| `.gitignore` | keeps `.env`, `node_modules/`, `dist/`, and logs out of Git |

### 3.4 npm scripts

| Folder | Script | Command | Use |
| :--- | :--- | :--- | :--- |
| `server/` | `build` | `tsc -p tsconfig.build.json` | compile the server |
| `server/` | `start` | `node dist/index.js` | start the compiled server |
| `server/` | `dev` | `npm run build && npm start` | build and start in one step |
| `server/` | `test` | `jest` | server tests (database tests run when `TEST_DATABASE_URL` is set) |
| `server/` | `db:init`, `db:seed`, `db:reset` | `node scripts/db.js <command>` | database setup (Section 2.2) |
| `client/` | `build` | `tsc --noEmit && vite build` | type check and build the client |
| `client/` | `dev` | `vite` | development server on port 5173 |
| `client/` | `test` | `vitest run` | client tests |

### 3.5 Configuration changes made during deployment

| Date | Change | Why | Commits |
| :--- | :--- | :--- | :--- |
| 29/11/2026 | Server entry point added: `server/src/app.ts` connects the REST API, Socket.io (library and timer handlers), `/health`, and the client build on one HTTP server; `server/src/index.ts` reads `.env`, checks the database, and starts the server | before this, the server could not be started | `8f6e0a3` to `a229f05` |
| 29/11/2026 | `build`, `start`, `dev` scripts and `tsconfig.build.json` | build and start the server with npm | `0ad981c`, `a229f05` |
| 29/11/2026 | Chat handlers (`chat:message`, `chat:emoji`) registered in `app.ts` | FR-5 on the running server | `b6fd222` (PR #19) |
| 29/11/2026 | The client is served by the server instead of a separate address; no `CLIENT_ORIGIN` / CORS setting | one address for the demo, fewer settings | PR #19 |

## 4. Verify the Deployment

| Step | Command or action | Expected result |
| --- | --- | --- |
| 1 | `npm test` | all test suites pass |
| 2 | `npm run db:init` | `Done. The store has N items.` |
| 3 | `npm start` | log shows `[db] connected, store has N items` and `listening on http://localhost:3000`, no error |
| 4 | open `http://localhost:3000` (client built) or `http://localhost:5173` (Vite) in the browser, register and log in | login succeeds, library screen opens |
| 5 | open a second browser tab with another user | both avatars are visible in the library |
| 6 | start a study session | the avatar shows the studying state |

## 5. Troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| `DATABASE_URL is not set` | no `.env` file | copy `.env.example` to `.env` and fill it in |
| `Reading .env needs Node.js 20.12 or newer` | old Node.js | update Node.js or set `DATABASE_URL` in the shell |
| `password authentication failed` | wrong user or password | check Section 2.2 step 1 and `DATABASE_URL` |
| `ECONNREFUSED 5432` | PostgreSQL not running | start the PostgreSQL service |
| `relation "items" does not exist` at start | database not initialized | run `npm run db:init` and `npm run db:seed` |
| Port already in use | another program uses `PORT` | change `PORT` in `.env` |
| Login fails with a token error | `JWT_SECRET` missing | set it in `.env` and restart |

## 6. Updating and Rollback

1. `git pull` on `main`, then `npm install`.
2. If the schema changed, run `npm run db:init` (existing tables are kept). In development you may use `db:reset`.
3. Restart the server.
4. If the new version fails, go back with `git checkout <last-good-commit>`, run `npm install`, restart. Take a database backup (`pg_dump studyloft > backup.sql`) before schema changes.

## 7. Security Notes

- `.env` is never committed.
- Passwords are stored as bcrypt hashes; tokens are signed with `JWT_SECRET`.
- Use a strong `JWT_SECRET` and a non-default database password outside development.

## 8. Logs and Outputs

### 8.1 Reference deployment from a clean clone

The process of Section 2 was followed on a clean clone of `main` (commit `2e0034e`) with an empty database. Full output: [`evidence/deployment-log.txt`](evidence/deployment-log.txt).

```text
# Reference deployment, 2026-11-29T15:55Z UTC; Linux x86_64; Node.js v22.23.5; npm 10.9.9; PostgreSQL 16.15
$ git clone https://github.com/delfin-kutukcu/BIL481-2026-Project.git && cd BIL481-2026-Project
$ git log -1 --format='%h %s'
2e0034e Merge pull request #21 from delfin-kutukcu/fix/timer-seat-warning
$ cd server && npm install
added 402 packages in 18s
$ cp .env.example .env   # DATABASE_URL and JWT_SECRET filled in (values not shown)
$ npm run db:init
db:init on localhost:5432/studyloft_demo
- Creating tables (src/db/schema.sql)
Done. The store has 0 items.
$ npm run db:seed
db:seed on localhost:5432/studyloft_demo
- Adding store items (src/db/seed.sql)
Done. The store has 8 items.
$ TEST_DATABASE_URL=postgres://...@localhost:5432/studyloft_test npm test
Test Suites: 19 passed, 19 total
Tests:       192 passed, 192 total
$ npm run build
studyloft-server@0.1.0 build
tsc -p tsconfig.build.json
$ cd ../client && npm install && npm run build
added 109 packages in 10s
dist/index.html                   0.39 kB │ gzip:  0.27 kB
dist/assets/index-BqNdjCsn.css    7.80 kB │ gzip:  2.13 kB
dist/assets/index-kbh4JmMA.js   287.86 kB │ gzip: 90.12 kB
✓ built in 1.16s
$ npm test
Test Files  3 passed (3)
Tests  17 passed (17)
$ cd ../server && npm start
[db] connected, store has 8 items
[server] StudyLoft listening on http://localhost:3000
[server] serving the client from BIL481-2026-Project/client/dist
$ curl http://localhost:3000/health
{"status":"ok"}
$ curl -s -o /dev/null -w '%{http_code} %{content_type}' http://localhost:3000/
200 text/html; charset=utf-8
$ curl http://localhost:3000/api/store/items   # without login
{"error":"UNAUTHORIZED"}
$ (Ctrl+C)
[api] GET /api/store/items 401 0ms
[server] SIGINT received, shutting down
```

**Result:** every step of Section 4 that can be checked from the terminal passed: 192 server tests and 17 client tests passed, the database has 8 store items, the server started without error, `/health` answered `ok`, the client page was served, and a request without login was rejected with `401`. Ctrl+C closed the server cleanly.

### 8.2 Failed start without a database

During the reference deployment the server was first started while PostgreSQL was not running. It stopped at once with a clear message, as Section 2.3 describes (Troubleshooting row `ECONNREFUSED 5432`):

```text
$ npm run db:init
db:init on localhost:5432/studyloft_demo
Database command failed: connect ECONNREFUSED 127.0.0.1:5432
$ npm start
[server] failed to start: connect ECONNREFUSED 127.0.0.1:5432
```

After PostgreSQL was started, the steps of Section 8.1 passed.

### 8.3 Server log while the application runs

Every REST request writes one line with method, path, status, and time, and every WebSocket connection writes a connect and a disconnect line. Logs of the test runs are in the Test Results Report, Section 8 (for example `test-results/at3/evidence/server.log` and `evidence/server-at4.log`).
