# MemLab API Documentation

Base URL: `http://localhost:5000/api`

All requests and responses use JSON. Send `Content-Type: application/json` with every POST request.

## Authentication

Simulations, run history and traces need a login. Sign up or log in to get a token, then send it with every request:

```
Authorization: Bearer <token>
```

Tokens expire after 7 days. Public endpoints: `/api`, `/api/health`, `/api/auth/signup`, `/api/auth/login`, `GET /api/allocation` and `GET /api/replacement`.

Demo account (from the seed data): `demo@memlab.com` / `demo1234`.

## Response format

**Success**

```json
{ "success": true, "data": { ... } }
```

**Error**

```json
{
  "success": false,
  "error": {
    "message": "Invalid input",
    "details": [
      { "field": "blocks[1]", "message": "memory block size must be a positive whole number (got -5)" }
    ]
  }
}
```

`details` is only present when there is something specific to point at.

| Status | Meaning |
|---|---|
| 200 | Success |
| 201 | Created (signup, saved trace) |
| 400 | Invalid input or invalid JSON |
| 401 | Missing, invalid or expired login token, or wrong email/password |
| 404 | Unknown route, unknown algorithm, or a run/trace that is not yours |
| 409 | Email already registered |
| 413 | Uploaded file too large |
| 500 | Unexpected server error |
| 503 | C++ OS core not built, or database not reachable |
| 504 | C++ OS core did not respond in time |

## Input formats

Number lists can be sent as JSON arrays or as text, so form fields can be passed straight through:

```json
{ "references": [7, 0, 1, 2] }
{ "references": "7, 0, 1, 2" }
{ "references": "7 0 1 2" }
```

Single numbers can be sent as numbers or numeric strings (`3` or `"3"`).

---

## General

### `GET /api/health`

Checks that the server is running, the C++ OS core responds and the database is reachable.

```json
{ "success": true, "data": { "server": "ok", "core": "MemLab OS core ready", "database": "ok" } }
```

---

## Auth

### `POST /api/auth/signup`

| Field | Rules |
|---|---|
| `name` | 2–100 characters |
| `email` | Valid email, stored in lower case, must not be registered already (409) |
| `password` | 6–72 characters, stored as a bcrypt hash |

```json
{ "name": "Ali", "email": "ali@example.com", "password": "secret123" }
```

Returns `201`:

```json
{
  "success": true,
  "data": {
    "user": { "id": 2, "name": "Ali", "email": "ali@example.com", "createdAt": "2026-12-22T10:00:00.000Z" },
    "token": "eyJhbGciOi..."
  }
}
```

### `POST /api/auth/login`

```json
{ "email": "ali@example.com", "password": "secret123" }
```

Returns the same `user` and `token` as signup. A wrong email or password returns `401 Invalid email or password`.

### `GET /api/auth/me`

Returns the logged in user: `{ "user": { ... } }`.

### `GET /api`

Lists all endpoints.

### `GET /api/allocation`, `GET /api/replacement`

List the supported algorithm names.

---

## Simulations

Every simulation below needs a login, and its result is **saved to the database** in the user's run history. The response includes the saved `runId`.

## Contiguous memory allocation

### `POST /api/allocation/:algorithm`

`:algorithm` is one of `first-fit`, `best-fit`, `worst-fit`, `next-fit`.

**Body**

| Field | Type | Rules |
|---|---|---|
| `blocks` | number[] | Free memory block sizes, 1–50 values, each a positive whole number |
| `processes` | number[] | Process sizes in request order, 1–50 values, each a positive whole number |

**Example**

```http
POST /api/allocation/first-fit
{ "blocks": [100, 500, 200, 300, 600], "processes": [212, 417, 112, 426] }
```

```json
{
  "success": true,
  "data": {
    "runId": 12,
    "algorithm": "first-fit",
    "allocations": [
      { "process": 1, "size": 212, "allocated": true, "block": 2, "blockRemaining": 288 },
      { "process": 2, "size": 417, "allocated": true, "block": 5, "blockRemaining": 183 },
      { "process": 3, "size": 112, "allocated": true, "block": 2, "blockRemaining": 176 },
      { "process": 4, "size": 426, "allocated": false, "block": null, "blockRemaining": null }
    ],
    "initialBlocks": [100, 500, 200, 300, 600],
    "finalBlocks": [100, 176, 200, 300, 183],
    "summary": {
      "allocatedProcesses": 3,
      "unallocatedProcesses": 1,
      "totalFreeMemory": 959,
      "largestFreeBlock": 300,
      "externalFragmentation": 659
    }
  }
}
```

- `block` is 1-based (block 1 is the first block), and `null` if the process could not be allocated.
- `blockRemaining` is the free space left in that block right after this allocation.
- `externalFragmentation` = total free memory − largest free block.

---

## Paging and address translation

### `POST /api/paging`

**Body**

| Field | Type | Rules |
|---|---|---|
| `pageSize` | number | 1–65536 |
| `frameCount` | number | Physical frames, 1–256 |
| `pageTable` | number[] | `pageTable[i]` = frame holding page i, or `-1` if not in memory. 1–256 entries, each from -1 to frameCount−1, and no two pages may use the same frame |
| `tlbSize` | number | TLB entries, 0–64 (0 = no TLB) |
| `addresses` | number[] | Logical addresses to translate, 1–100 values, each ≥ 0 |

The TLB starts filled with the first mapped pages and uses FIFO eviction.

**Example**

```http
POST /api/paging
{ "pageSize": 100, "frameCount": 4, "pageTable": [2, -1, 0, 3], "tlbSize": 2, "addresses": [50, 150, 999] }
```

```json
{
  "success": true,
  "data": {
    "algorithm": "paging",
    "pageSize": 100,
    "frameCount": 4,
    "pageCount": 4,
    "tlbSize": 2,
    "translations": [
      { "logicalAddress": 50, "page": 0, "offset": 50, "valid": true, "tlbHit": true,
        "pageFault": false, "frame": 2, "physicalAddress": 250 },
      { "logicalAddress": 150, "page": 1, "offset": 50, "valid": true, "tlbHit": false,
        "pageFault": true, "frame": null, "physicalAddress": null },
      { "logicalAddress": 999, "page": 9, "offset": 99, "valid": false, "tlbHit": false,
        "pageFault": false, "frame": null, "physicalAddress": null }
    ],
    "summary": {
      "totalAddresses": 3, "tlbHits": 1, "tlbMisses": 1, "pageFaults": 1,
      "invalidAddresses": 1, "tlbHitRatio": 0.5
    }
  }
}
```

- `valid: false`: the page number is outside the page table (address out of range).
- `pageFault: true`: the page exists but is not in memory (`-1` in the page table).
- physical address = frame × pageSize + offset.

---

## Page replacement

### `POST /api/replacement/:algorithm`

`:algorithm` is one of `fifo`, `lru`, `optimal`, `clock`.

**Body**

| Field | Type | Rules |
|---|---|---|
| `frames` | number | Number of frames, 1–20 |
| `references` | number[] | Page reference string, 1–100 values, each from 0 to 999 |

**Example**

```http
POST /api/replacement/fifo
{ "frames": 3, "references": [7, 0, 1, 2, 0] }
```

```json
{
  "success": true,
  "data": {
    "algorithm": "fifo",
    "frameCount": 3,
    "steps": [
      { "step": 1, "page": 7, "frames": [7, null, null], "hit": false, "evicted": null },
      { "step": 2, "page": 0, "frames": [7, 0, null], "hit": false, "evicted": null },
      { "step": 3, "page": 1, "frames": [7, 0, 1], "hit": false, "evicted": null },
      { "step": 4, "page": 2, "frames": [2, 0, 1], "hit": false, "evicted": 7 },
      { "step": 5, "page": 0, "frames": [2, 0, 1], "hit": true, "evicted": null }
    ],
    "summary": { "totalReferences": 5, "hits": 1, "faults": 4, "hitRatio": 0.2, "faultRatio": 0.8 }
  }
}
```

- `frames` shows the frame contents **after** each reference; `null` = empty frame.
- `evicted` is the page that was replaced, or `null` if nothing was replaced.

### `POST /api/replacement/:algorithm/compare`

Runs the same reference string once for each frame count from `minFrames` to `maxFrames` (each 1–20) and reports where adding a frame **increased** the faults (Belady's anomaly). Not saved to history.

```json
{ "references": [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], "minFrames": 1, "maxFrames": 5 }
```

```json
{
  "success": true,
  "data": {
    "algorithm": "fifo",
    "totalReferences": 12,
    "results": [
      { "frames": 1, "faults": 12, "hits": 0 },
      { "frames": 2, "faults": 12, "hits": 0 },
      { "frames": 3, "faults": 9, "hits": 3 },
      { "frames": 4, "faults": 10, "hits": 2 },
      { "frames": 5, "faults": 5, "hits": 7 }
    ],
    "beladyAnomaly": true,
    "anomalies": [{ "fromFrames": 3, "toFrames": 4 }]
  }
}
```

---

## Run history

### `GET /api/runs`

The user's saved runs, newest first. Each run has the summary only; open one run for the full steps.

| Query | Default | Rules |
|---|---|---|
| `category` | all | `allocation`, `paging` or `replacement` |
| `limit` | 20 | 1–100 |
| `offset` | 0 | 0 or more |

```json
{
  "success": true,
  "data": {
    "runs": [
      { "id": 12, "traceId": null, "category": "replacement", "algorithm": "lru",
        "input": { "frames": 3, "references": [7, 0, 1] },
        "summary": { "totalReferences": 3, "hits": 0, "faults": 3, "hitRatio": 0, "faultRatio": 1 },
        "createdAt": "2026-12-22T10:05:00.000Z" }
    ],
    "limit": 20,
    "offset": 0
  }
}
```

### `GET /api/runs/:id`

One run with the full `result` (the same data the simulation returned).

### `DELETE /api/runs/:id`

Deletes one of the user's runs. A run that belongs to another user returns `404`.

---

## Saved traces

A trace is a saved input that can be run again with any algorithm of its category.

### `POST /api/traces`

```json
{
  "name": "Belady example",
  "category": "replacement",
  "input": { "frames": 3, "references": [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5] }
}
```

`input` is checked with the same rules as running that category directly; errors are reported as `input.<field>`. Returns `201` with the trace.

### `POST /api/traces/upload`

Upload a reference string file (`multipart/form-data`).

| Field | Rules |
|---|---|
| `file` | `.txt` or `.csv`, max 16 KB; page numbers separated by spaces, commas or new lines |
| `frames` | 1–20 |
| `name` | Optional, defaults to the file name |

Returns `201` with a `replacement` trace.

### `GET /api/traces?category=replacement`, `GET /api/traces/:id`, `DELETE /api/traces/:id`

List, open or delete the user's traces.

### `POST /api/traces/:id/run`

Runs a saved trace and saves the result in run history (with `traceId`). Fields in the body override the saved input, for example to try more frames:

```json
{ "algorithm": "fifo", "frames": 4 }
```

`algorithm` must match the trace category (`paging` traces can leave it out).

---

## Database

MySQL 8, 3 related tables. Schema: `backend/db/schema.sql`, seed data: `backend/db/seed.js`.

```
users 1 ──< traces 1 ──< simulation_runs >── 1 users
```

| Table | Purpose |
|---|---|
| `users` | Accounts (password stored as a bcrypt hash) |
| `traces` | Inputs a user saved, e.g. an uploaded reference string |
| `simulation_runs` | Every simulation run: algorithm, input and the full result from the C++ core |

Deleting a user deletes their traces and runs. Deleting a trace keeps its runs (`trace_id` becomes `NULL`).

---

## Test results

Textbook reference string `7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1` with 3 frames:

| Algorithm | Faults | Hits |
|---|---|---|
| FIFO | 15 | 5 |
| LRU | 12 | 8 |
| Optimal | 9 | 11 |
| Clock | 14 | 6 |

Blocks `100 500 200 300 600`, processes `212 417 112 426`:

| Algorithm | Blocks chosen (P1–P4) |
|---|---|
| First Fit | 2, 5, 2, not allocated |
| Best Fit | 4, 2, 3, 5 |
| Worst Fit | 5, 2, 5, not allocated |
| Next Fit | 2, 5, 2, not allocated |

- Automated tests: `npm test`, 54 tests, all passing.
- Postman collection: `postman/MemLab.postman_collection.json`, 39 requests and 92 assertions, all passing. Run the folders in order: **Auth → Signup** saves the token the other requests use.
