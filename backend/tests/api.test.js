// API tests for the MemLab backend.
// Run from backend/:  npm test
// Needs: the C++ OS core built (make inside os-core/) and MySQL set up
// (npm run db:setup). Test users are deleted at the end.

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const pool = require('../src/db/pool');

const TEST_DOMAIN = '@memlab.test';
const PASSWORD = 'secret123';

let server;
let baseUrl;
let token;       // logged in test user
let email;

async function request(method, path, { body, raw, auth = token } = {}) {
    const headers = {};
    if (auth)
        headers.Authorization = `Bearer ${auth}`;
    if (body !== undefined || raw !== undefined)
        headers['Content-Type'] = 'application/json';

    const res = await fetch(baseUrl + path, {
        method,
        headers,
        body: raw !== undefined ? raw : body !== undefined ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, body: await res.json() };
}

const get = (path, opts) => request('GET', path, opts);
const post = (path, body, opts = {}) => request('POST', path, { ...opts, body });
const del = (path, opts) => request('DELETE', path, opts);

function newEmail() {
    return `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${TEST_DOMAIN}`;
}

async function signup(userEmail) {
    const res = await post('/auth/signup', { name: 'Test User', email: userEmail, password: PASSWORD },
        { auth: null });
    return res.body.data.token;
}

before(async () => {
    await new Promise((resolve) => {
        server = app.listen(0, () => {
            baseUrl = `http://localhost:${server.address().port}/api`;
            resolve();
        });
    });
    email = newEmail();
    token = await signup(email);
});

after(async () => {
    await pool.query('DELETE FROM users WHERE email LIKE ?', [`%${TEST_DOMAIN}`]);
    await pool.end();
    await new Promise((resolve) => server.close(resolve));
});

function fields(body) {
    return body.error.details.map((d) => d.field);
}

// Textbook example (Silberschatz)
const BLOCKS = [100, 500, 200, 300, 600];
const PROCESSES = [212, 417, 112, 426];
const REFERENCES = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];

describe('General', () => {
    test('GET /api/health reports server, C++ core and database ready', async () => {
        const { status, body } = await get('/health');
        assert.equal(status, 200);
        assert.equal(body.success, true);
        assert.equal(body.data.server, 'ok');
        assert.equal(body.data.core, 'MemLab OS core ready');
        assert.equal(body.data.database, 'ok');
    });

    test('GET /api lists endpoints', async () => {
        const { status, body } = await get('');
        assert.equal(status, 200);
        assert.ok(body.data.endpoints.length >= 6);
    });

    test('GET /api/allocation and /api/replacement list algorithms', async () => {
        assert.deepEqual((await get('/allocation')).body.data.algorithms,
            ['first-fit', 'best-fit', 'worst-fit', 'next-fit']);
        assert.deepEqual((await get('/replacement')).body.data.algorithms,
            ['fifo', 'lru', 'optimal', 'clock']);
    });

    test('unknown route returns 404', async () => {
        const { status, body } = await get('/does-not-exist');
        assert.equal(status, 404);
        assert.equal(body.success, false);
    });
});

describe('Contiguous allocation', () => {
    const expectedBlocks = {
        'first-fit': [2, 5, 2, null],
        'best-fit': [4, 2, 3, 5],
        'worst-fit': [5, 2, 5, null],
        'next-fit': [2, 5, 2, null],
    };

    for (const [algorithm, blocks] of Object.entries(expectedBlocks)) {
        test(`${algorithm} allocates the textbook example correctly`, async () => {
            const { status, body } = await post(`/allocation/${algorithm}`,
                { blocks: BLOCKS, processes: PROCESSES });

            assert.equal(status, 200);
            assert.equal(body.data.algorithm, algorithm);
            assert.deepEqual(body.data.allocations.map((a) => a.block), blocks);
            assert.deepEqual(body.data.initialBlocks, BLOCKS);
        });
    }

    test('first-fit final blocks and summary are correct', async () => {
        const { body } = await post('/allocation/first-fit', { blocks: BLOCKS, processes: PROCESSES });
        assert.deepEqual(body.data.finalBlocks, [100, 176, 200, 300, 183]);
        assert.deepEqual(body.data.summary, {
            allocatedProcesses: 3,
            unallocatedProcesses: 1,
            totalFreeMemory: 959,
            largestFreeBlock: 300,
            externalFragmentation: 659,
        });
    });

    test('unallocated process has allocated=false and null block', async () => {
        const { body } = await post('/allocation/first-fit', { blocks: BLOCKS, processes: PROCESSES });
        assert.deepEqual(body.data.allocations[3],
            { process: 4, size: 426, allocated: false, block: null, blockRemaining: null });
    });

    test('accepts comma separated strings from form inputs', async () => {
        const { status, body } = await post('/allocation/best-fit',
            { blocks: '100, 500, 200, 300, 600', processes: '212 417 112 426' });
        assert.equal(status, 200);
        assert.deepEqual(body.data.allocations.map((a) => a.block), [4, 2, 3, 5]);
    });
});

describe('Paging and address translation', () => {
    const input = { pageSize: 100, frameCount: 4, pageTable: [2, -1, 0, 3], tlbSize: 2,
        addresses: [50, 150, 250, 999] };

    test('translates logical to physical addresses', async () => {
        const { status, body } = await post('/paging', input);
        assert.equal(status, 200);

        const t = body.data.translations;
        assert.equal(t[0].physicalAddress, 250);  // page 0 -> frame 2
        assert.equal(t[0].tlbHit, true);
        assert.equal(t[1].pageFault, true);       // page 1 not in memory
        assert.equal(t[1].physicalAddress, null);
        assert.equal(t[2].physicalAddress, 50);   // page 2 -> frame 0
        assert.equal(t[3].valid, false);          // page 9 does not exist
    });

    test('summary counts TLB hits, misses and faults', async () => {
        const { body } = await post('/paging', input);
        assert.deepEqual(body.data.summary, {
            totalAddresses: 4, tlbHits: 2, tlbMisses: 1, pageFaults: 1,
            invalidAddresses: 1, tlbHitRatio: 0.6667,
        });
    });

    test('TLB miss then hit after the page is cached', async () => {
        const { body } = await post('/paging', { pageSize: 10, frameCount: 4,
            pageTable: [0, 1, 2, 3], tlbSize: 1, addresses: [35, 35] });
        assert.equal(body.data.translations[0].tlbHit, false);
        assert.equal(body.data.translations[1].tlbHit, true);
        assert.equal(body.data.translations[1].physicalAddress, 35);
    });
});

describe('Page replacement', () => {
    const expectedFaults = { fifo: 15, lru: 12, optimal: 9, clock: 14 };

    for (const [algorithm, faults] of Object.entries(expectedFaults)) {
        test(`${algorithm} gives ${faults} faults on the textbook string`, async () => {
            const { status, body } = await post(`/replacement/${algorithm}`,
                { frames: 3, references: REFERENCES });

            assert.equal(status, 200);
            assert.equal(body.data.summary.faults, faults);
            assert.equal(body.data.summary.hits, 20 - faults);
            assert.equal(body.data.steps.length, 20);
            assert.deepEqual(body.data.steps[0], { step: 1, page: 7, frames: [7, null, null], hit: false, evicted: null });
        });
    }

    test('FIFO shows Belady\'s anomaly (more frames, more faults)', async () => {
        const references = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
        const three = await post('/replacement/fifo', { frames: 3, references });
        const four = await post('/replacement/fifo', { frames: 4, references });
        assert.equal(three.body.data.summary.faults, 9);
        assert.equal(four.body.data.summary.faults, 10);
    });

    test('evicted page is reported on replacement', async () => {
        const { body } = await post('/replacement/lru', { frames: 3, references: REFERENCES });
        assert.equal(body.data.steps[3].evicted, 7);  // page 2 replaces 7
    });
});

describe('Validation and error handling', () => {
    test('unknown algorithm returns 404 with the valid names', async () => {
        const { status, body } = await post('/replacement/random', { frames: 3, references: [1] });
        assert.equal(status, 404);
        assert.match(body.error.details[0].message, /fifo, lru, optimal, clock/);
    });

    test('missing fields are reported', async () => {
        const { status, body } = await post('/allocation/first-fit', {});
        assert.equal(status, 400);
        assert.deepEqual(fields(body), ['blocks', 'processes']);
    });

    test('invalid block sizes are reported by position', async () => {
        const { status, body } = await post('/allocation/worst-fit',
            { blocks: [100, -5, 'abc', 2.5, 0], processes: [10] });
        assert.equal(status, 400);
        assert.deepEqual(fields(body), ['blocks[1]', 'blocks[2]', 'blocks[3]', 'blocks[4]']);
    });

    test('invalid process sizes are rejected', async () => {
        const { status, body } = await post('/allocation/next-fit', { blocks: [100], processes: [0] });
        assert.equal(status, 400);
        assert.deepEqual(fields(body), ['processes[0]']);
    });

    test('empty and non-array lists are rejected', async () => {
        const { body } = await post('/allocation/best-fit', { blocks: [], processes: { a: 1 } });
        assert.deepEqual(fields(body), ['blocks', 'processes']);
    });

    test('frame count must be between 1 and 20', async () => {
        assert.equal((await post('/replacement/lru', { frames: 0, references: [1] })).status, 400);
        assert.equal((await post('/replacement/lru', { frames: 21, references: [1] })).status, 400);
    });

    test('negative page references are rejected', async () => {
        const { status, body } = await post('/replacement/optimal', { frames: 3, references: [1, -2] });
        assert.equal(status, 400);
        assert.deepEqual(fields(body), ['references[1]']);
    });

    test('too many references are rejected', async () => {
        const { status } = await post('/replacement/clock',
            { frames: 3, references: new Array(101).fill(1) });
        assert.equal(status, 400);
    });

    test('page table frame must exist', async () => {
        const { status, body } = await post('/paging', { pageSize: 100, frameCount: 2,
            pageTable: [0, 5], tlbSize: 1, addresses: [10] });
        assert.equal(status, 400);
        assert.deepEqual(fields(body), ['pageTable[1]']);
    });

    test('two pages cannot share one frame', async () => {
        const { status, body } = await post('/paging', { pageSize: 100, frameCount: 4,
            pageTable: [1, 1], tlbSize: 1, addresses: [10] });
        assert.equal(status, 400);
        assert.match(body.error.details[0].message, /already used by page 0/);
    });

    test('invalid JSON body returns 400', async () => {
        const { status, body } = await post('/paging', undefined, { raw: '{bad json' });
        assert.equal(status, 400);
        assert.equal(body.error.message, 'Request body is not valid JSON');
    });

    test('missing body returns 400', async () => {
        const res = await fetch(baseUrl + '/paging', {
            method: 'POST', headers: { Authorization: `Bearer ${token}` },
        });
        assert.equal(res.status, 400);
    });
});

describe('Authentication', () => {
    test('signup returns 201 with user and token, no password', async () => {
        const userEmail = newEmail();
        const { status, body } = await post('/auth/signup',
            { name: '  Sara  ', email: userEmail.toUpperCase(), password: PASSWORD }, { auth: null });
        assert.equal(status, 201);
        assert.equal(body.data.user.name, 'Sara');
        assert.equal(body.data.user.email, userEmail);  // stored in lower case
        assert.ok(body.data.token);
        assert.equal(body.data.user.passwordHash, undefined);
        assert.equal(body.data.user.password_hash, undefined);
    });

    test('duplicate email returns 409', async () => {
        const { status } = await post('/auth/signup', { name: 'Again', email, password: PASSWORD }, { auth: null });
        assert.equal(status, 409);
    });

    test('signup validates name, email and password', async () => {
        const { status, body } = await post('/auth/signup', { name: 'A', email: 'not-an-email', password: '123' },
            { auth: null });
        assert.equal(status, 400);
        assert.deepEqual(fields(body), ['name', 'email', 'password']);
    });

    test('login with correct password returns a token', async () => {
        const { status, body } = await post('/auth/login', { email, password: PASSWORD }, { auth: null });
        assert.equal(status, 200);
        assert.ok(body.data.token);
        assert.equal(body.data.user.email, email);
    });

    test('login with wrong password or unknown email returns 401', async () => {
        const wrong = await post('/auth/login', { email, password: 'wrong-password' }, { auth: null });
        const unknown = await post('/auth/login', { email: newEmail(), password: PASSWORD }, { auth: null });
        assert.equal(wrong.status, 401);
        assert.equal(unknown.status, 401);
        assert.equal(wrong.body.error.message, unknown.body.error.message);
    });

    test('GET /auth/me returns the logged in user', async () => {
        const { status, body } = await get('/auth/me');
        assert.equal(status, 200);
        assert.equal(body.data.user.email, email);
    });

    test('simulations need a valid token', async () => {
        const input = { frames: 3, references: [1, 2, 3] };
        assert.equal((await post('/replacement/fifo', input, { auth: null })).status, 401);
        assert.equal((await post('/replacement/fifo', input, { auth: 'not.a.token' })).status, 401);
        assert.equal((await get('/runs', { auth: null })).status, 401);
    });
});

describe('Saved runs (database)', () => {
    test('every simulation is saved and listed in history', async () => {
        const run = await post('/replacement/lru', { frames: 3, references: REFERENCES });
        assert.equal(run.status, 200);
        assert.ok(Number.isInteger(run.body.data.runId));

        const list = await get('/runs?category=replacement');
        const saved = list.body.data.runs.find((r) => r.id === run.body.data.runId);
        assert.ok(saved);
        assert.equal(saved.algorithm, 'lru');
        assert.equal(saved.summary.faults, 12);
        assert.equal(saved.result, undefined);  // list has summary only
    });

    test('GET /runs/:id returns the full result with steps', async () => {
        const run = await post('/allocation/first-fit', { blocks: BLOCKS, processes: PROCESSES });
        const { status, body } = await get(`/runs/${run.body.data.runId}`);
        assert.equal(status, 200);
        assert.deepEqual(body.data.run.input, { blocks: BLOCKS, processes: PROCESSES });
        assert.deepEqual(body.data.run.result.finalBlocks, [100, 176, 200, 300, 183]);
    });

    test('users cannot see or delete each other\'s runs', async () => {
        const run = await post('/replacement/fifo', { frames: 2, references: [1, 2, 1] });
        const otherToken = await signup(newEmail());
        assert.equal((await get(`/runs/${run.body.data.runId}`, { auth: otherToken })).status, 404);
        assert.equal((await del(`/runs/${run.body.data.runId}`, { auth: otherToken })).status, 404);
    });

    test('DELETE /runs/:id removes the run', async () => {
        const run = await post('/replacement/clock', { frames: 2, references: [1, 2, 3] });
        assert.equal((await del(`/runs/${run.body.data.runId}`)).status, 200);
        assert.equal((await get(`/runs/${run.body.data.runId}`)).status, 404);
    });

    test('invalid history query returns 400', async () => {
        const { status, body } = await get('/runs?limit=500&category=games');
        assert.equal(status, 400);
        assert.deepEqual(fields(body), ['category', 'limit']);
    });
});

describe('Saved traces', () => {
    test('save a trace and run it with different algorithms', async () => {
        const created = await post('/traces', {
            name: 'Lab example', category: 'replacement', input: { frames: 3, references: REFERENCES },
        });
        assert.equal(created.status, 201);
        const id = created.body.data.trace.id;

        const fifo = await post(`/traces/${id}/run`, { algorithm: 'fifo' });
        const optimal = await post(`/traces/${id}/run`, { algorithm: 'optimal' });
        assert.equal(fifo.body.data.summary.faults, 15);
        assert.equal(optimal.body.data.summary.faults, 9);

        const run = await get(`/runs/${fifo.body.data.runId}`);
        assert.equal(run.body.data.run.traceId, id);
    });

    test('running a trace can override frames', async () => {
        const created = await post('/traces', {
            name: 'Belady', category: 'replacement',
            input: { frames: 3, references: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5] },
        });
        const four = await post(`/traces/${created.body.data.trace.id}/run`, { algorithm: 'fifo', frames: 4 });
        assert.equal(four.body.data.summary.faults, 10);
    });

    test('trace input is validated like a normal run', async () => {
        const { status, body } = await post('/traces', {
            name: '', category: 'allocation', input: { blocks: [-1], processes: [10] },
        });
        assert.equal(status, 400);
        assert.deepEqual(fields(body), ['name', 'input.blocks[0]']);
    });

    test('wrong algorithm for the trace category returns 400', async () => {
        const created = await post('/traces', {
            name: 'Alloc', category: 'allocation', input: { blocks: BLOCKS, processes: PROCESSES },
        });
        const { status } = await post(`/traces/${created.body.data.trace.id}/run`, { algorithm: 'fifo' });
        assert.equal(status, 400);
    });

    test('upload a reference string file', async () => {
        const form = new FormData();
        form.append('frames', '3');
        form.append('file', new Blob(['7 0 1 2 0 3 0 4\n2 3 0 3 2 1 2 0\n1,7,0,1\n'], { type: 'text/plain' }),
            'refs.txt');

        const res = await fetch(`${baseUrl}/traces/upload`, {
            method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form,
        });
        const body = await res.json();
        assert.equal(res.status, 201);
        assert.equal(body.data.trace.name, 'refs.txt');
        assert.deepEqual(body.data.trace.input.references, REFERENCES);
    });

    test('upload rejects bad file contents', async () => {
        const form = new FormData();
        form.append('frames', '3');
        form.append('file', new Blob(['1 2 x 4'], { type: 'text/plain' }), 'bad.txt');

        const res = await fetch(`${baseUrl}/traces/upload`, {
            method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form,
        });
        assert.equal(res.status, 400);
    });

    test('other users cannot open a trace', async () => {
        const created = await post('/traces', {
            name: 'Private', category: 'replacement', input: { frames: 2, references: [1, 2] },
        });
        const otherToken = await signup(newEmail());
        assert.equal((await get(`/traces/${created.body.data.trace.id}`, { auth: otherToken })).status, 404);
    });
});

describe('Belady\'s anomaly comparison', () => {
    test('FIFO compare finds the anomaly from 3 to 4 frames', async () => {
        const { status, body } = await post('/replacement/fifo/compare', {
            references: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], minFrames: 1, maxFrames: 5,
        });
        assert.equal(status, 200);
        assert.deepEqual(body.data.results.map((r) => r.faults), [12, 12, 9, 10, 5]);
        assert.equal(body.data.beladyAnomaly, true);
        assert.deepEqual(body.data.anomalies, [{ fromFrames: 3, toFrames: 4 }]);
    });

    test('LRU never shows the anomaly', async () => {
        const { body } = await post('/replacement/lru/compare', {
            references: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5], minFrames: 1, maxFrames: 5,
        });
        assert.equal(body.data.beladyAnomaly, false);
    });

    test('minFrames greater than maxFrames returns 400', async () => {
        const { status } = await post('/replacement/fifo/compare', { references: [1, 2], minFrames: 5, maxFrames: 2 });
        assert.equal(status, 400);
    });
});
