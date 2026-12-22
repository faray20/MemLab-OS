// Seed data: a demo account with saved traces and a few runs.
// Safe to run more than once: the demo user is only created if missing.
const bcrypt = require('bcryptjs');
const users = require('../src/models/userModel');
const traces = require('../src/models/traceModel');
const simulations = require('../src/services/simulationService');

const DEMO = { name: 'Demo Student', email: 'demo@memlab.com', password: 'demo1234' };

const DEMO_TRACES = [
    {
        name: 'Textbook reference string',
        category: 'replacement',
        input: { frames: 3, references: [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1] },
    },
    {
        name: "Belady's anomaly",
        category: 'replacement',
        input: { frames: 3, references: [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5] },
    },
    {
        name: 'Textbook allocation',
        category: 'allocation',
        input: { blocks: [100, 500, 200, 300, 600], processes: [212, 417, 112, 426] },
    },
    {
        name: 'Paging with a 2-entry TLB',
        category: 'paging',
        input: { pageSize: 100, frameCount: 4, pageTable: [2, -1, 0, 3], tlbSize: 2, addresses: [50, 150, 250, 999] },
    },
];

// Runs stored for the demo user: [trace index, algorithm]
const DEMO_RUNS = [[0, 'fifo'], [0, 'lru'], [0, 'optimal'], [2, 'best-fit'], [3, 'paging']];

async function seed() {
    if (await users.findByEmailWithPassword(DEMO.email)) {
        console.log(`Seed skipped: ${DEMO.email} already exists`);
        return;
    }

    const user = await users.createUser({
        name: DEMO.name,
        email: DEMO.email,
        passwordHash: await bcrypt.hash(DEMO.password, 10),
    });

    const saved = [];
    for (const t of DEMO_TRACES)
        saved.push(await traces.createTrace({ userId: user.id, ...t }));

    let runCount = 0;
    try {
        for (const [index, algorithm] of DEMO_RUNS) {
            const trace = saved[index];
            await simulations.runAndSave({
                userId: user.id, traceId: trace.id, category: trace.category, algorithm, input: trace.input,
            });
            runCount++;
        }
    }
    catch (err) {
        console.warn(`Runs not seeded (${err.message}). Build os-core first, then reseed.`);
    }

    console.log(`Seeded demo user ${DEMO.email} / ${DEMO.password} with ` +
        `${saved.length} traces and ${runCount} runs`);
}

module.exports = { seed, DEMO };
