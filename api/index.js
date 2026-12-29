// Vercel entry point: every /api/* request runs the Express backend in this function.
// Local development and Docker use backend/server.js instead.
const fs = require('fs');
const path = require('path');

// The C++ core is built during the Vercel build and shipped with this function
// (see vercel.json). Copy it to /tmp so it is sure to be executable.
const bundledCore = path.join(process.cwd(), 'os-core', 'memlab');
const runnableCore = '/tmp/memlab';

if (!process.env.MEMLAB_BIN && fs.existsSync(bundledCore)) {
    if (!fs.existsSync(runnableCore)) {
        fs.copyFileSync(bundledCore, runnableCore);
        fs.chmodSync(runnableCore, 0o755);
    }
    process.env.MEMLAB_BIN = runnableCore;
}

const app = require('../backend/src/app');
const { setupDatabase } = require('../backend/db/setup');

// Create the tables and the demo account on the first request after a cold start.
// If the database is down, requests still go through and report it (503).
let ready = null;

module.exports = async (req, res) => {
    if (!ready) {
        ready = setupDatabase({ attempts: 2 }).catch((err) => {
            console.error('Database setup failed:', err.code || '', err.message);
            ready = null;
        });
    }
    await ready;
    return app(req, res);
};
