# MemLab-OS

MemLab: Memory Management Visualiser (Operating Systems lab project).

| Part | Folder | Status |
|---|---|---|
| OS core (C++): allocation, paging, page replacement | `os-core/` | Sprint 1 ✔ |
| Backend REST API (Node.js + Express) and MySQL database | `backend/` | Sprint 2 ✔ |
| Frontend | `frontend/` | Sprint 3 |

```
Frontend ──HTTP/JSON──► Express backend ──runs──► os-core/memlab (C++) ──► JSON
                              │
                              └──► MySQL (users, saved traces, run history)
```

## Requirements

- C++ compiler with C++17 and `make`
  - Linux / WSL: `sudo apt install build-essential`
  - Windows: MinGW (`g++` and `mingw32-make`), with its `bin` folder on PATH
- Node.js 18 or newer
- MySQL 8

## Setup

**1. Build the C++ OS core**

```bash
cd os-core
make            # Windows: mingw32-make
```

This creates `os-core/memlab` (`memlab.exe` on Windows).

**2. Configure the backend**

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env`: set `DB_USER` and `DB_PASSWORD` for your MySQL server, and `JWT_SECRET` to a long random string.

**3. Create the database**

```bash
npm run db:setup
```

This creates the `memlab` database and its tables from `db/schema.sql`, and adds seed data with a demo account: **demo@memlab.com / demo1234**.

**4. Start the backend**

```bash
npm start
```

The API runs at `http://localhost:5000/api`. Check it at `http://localhost:5000/api/health`; it should report the server, the C++ core and the database as ready.

**5. Run the tests**

```bash
cd backend
npm test
```

## Using the OS core directly

Without arguments it opens the interactive menu:

```bash
./memlab
```

With arguments it runs one algorithm and prints JSON (this is what the backend uses):

```bash
./memlab fifo --frames 3 --references 7,0,1,2,0,3
./memlab best-fit --blocks 100,500,200 --processes 212,417
./memlab paging --page-size 100 --frames 4 --page-table 2,-1,0,3 --tlb-size 2 --addresses 50,150
```

## API

| Method | Endpoint | Body | Login |
|---|---|---|---|
| GET | `/api/health` | – | – |
| POST | `/api/auth/signup` | `{ name, email, password }` | – |
| POST | `/api/auth/login` | `{ email, password }` | – |
| GET | `/api/auth/me` | – | ✔ |
| POST | `/api/allocation/:algorithm` | `{ blocks, processes }` | ✔ |
| POST | `/api/paging` | `{ pageSize, frameCount, pageTable, tlbSize, addresses }` | ✔ |
| POST | `/api/replacement/:algorithm` | `{ frames, references }` | ✔ |
| POST | `/api/replacement/:algorithm/compare` | `{ references, minFrames, maxFrames }` | ✔ |
| GET / DELETE | `/api/runs`, `/api/runs/:id` | – | ✔ |
| GET / POST / DELETE | `/api/traces`, `/api/traces/:id` | `{ name, category, input }` | ✔ |
| POST | `/api/traces/upload` | form-data: `file`, `frames`, `name` | ✔ |
| POST | `/api/traces/:id/run` | `{ algorithm, ...overrides }` | ✔ |

Send the token from signup/login as `Authorization: Bearer <token>`. Every simulation is saved in the user's run history.

Allocation algorithms: `first-fit`, `best-fit`, `worst-fit`, `next-fit`.
Replacement algorithms: `fifo`, `lru`, `optimal`, `clock`.

Full details: [backend/docs/API.md](backend/docs/API.md). Postman collection: `backend/postman/MemLab.postman_collection.json` (import it into Postman and run the collection).

## Configuration

Optional environment variables for the backend:

| Variable | Default | Purpose |
|---|---|---|
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | `localhost`, `3306`, `root`, –, `memlab` | MySQL connection |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | `false` | Set `true` for a local MySQL 8 without TLS |
| `JWT_SECRET` | – | Secret for login tokens (required in production) |
| `JWT_EXPIRES_IN` | `7d` | Login token lifetime |
| `PORT` | `5000` | Server port |
| `MEMLAB_BIN` | `../os-core/memlab(.exe)` | Path to the C++ executable |
| `CORE_TIMEOUT_MS` | `5000` | Max time for one C++ run |
| `CORS_ORIGIN` | `*` | Allowed frontend origin |

## Project structure

```
os-core/
├── main.cpp                  menu, or API mode when given arguments
├── api/                      JSON output for the backend
├── allocation/               first, best, worst, next fit
├── paging/                   page table, TLB, address translation
└── replacement/              FIFO, LRU, Optimal, Clock
backend/
├── server.js                 starts the server
├── db/                       schema.sql, setup and seed scripts
├── src/app.js                Express app
├── src/routes/               API routes
├── src/services/             runs the C++ executable, saves results
├── src/models/               MySQL queries (users, traces, runs)
├── src/validators/           input validation
├── src/middleware/           login check, validation, error handling
├── tests/                    automated API tests
├── postman/                  Postman collection
└── docs/API.md               API documentation
```

## Team

| Member | GitHub | Sprint 1 (OS core) | Sprint 2 (Backend) |
|---|---|---|---|
| 1 | faray20 | First Fit, Best Fit, main menu, Makefile | C++ to Node.js integration, MySQL database, saving runs |
| 2 | benishmanzoor | Worst Fit, Next Fit | Express server, API routes, saved traces and upload |
| 3 | falakmajeed | Paging, TLB, FIFO | Validation, error handling, Belady comparison |
| 4 | ahmadmoeez | LRU, Optimal, Clock | Login and signup, API tests, Postman, documentation |
