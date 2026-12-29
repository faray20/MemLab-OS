// Creates the database and tables, then loads seed data.
// Usage (from backend/):  npm run db:setup        schema + seed
//                         npm run db:setup -- --no-seed
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('../src/config');
const { seed } = require('./seed');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// MySQL can take a few seconds to accept connections after it starts
// (e.g. right after the MySQL service starts), so retry before giving up.
async function connectWithRetry(options, attempts = 15) {
    for (let i = 1; ; i++) {
        try {
            const conn = await mysql.createConnection(options);
            await conn.query('SELECT 1');
            return conn;
        }
        catch (err) {
            if (i >= attempts || ['ER_ACCESS_DENIED_ERROR', 'PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED'].includes(err.code))
                throw err;
            console.log(`Waiting for MySQL (${err.code || err.message}), attempt ${i}/${attempts}`);
            await sleep(2000);
        }
    }
}

// Creates the database and tables if they are missing, then adds the seed data.
// Also used by the Vercel entry point (api/index.js) on its first request.
async function setupDatabase({ withSeed = true, attempts = 15 } = {}) {
    const { database, ...server } = config.db;

    if (!/^\w+$/.test(database))
        throw new Error(`Invalid DB_NAME "${database}" (letters, numbers and _ only)`);

    const conn = await connectWithRetry({ ...server, multipleStatements: true }, attempts);
    try {
        await conn.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
        await conn.query(`USE \`${database}\``);
        await conn.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
    } finally {
        await conn.end();
    }
    console.log(`Schema ready in database "${database}"`);

    if (withSeed)
        await seed();
}

async function main() {
    await setupDatabase({ withSeed: !process.argv.includes('--no-seed') });
    await require('../src/db/pool').end();
}

if (require.main === module) {
    main().catch((err) => {
        console.error('Database setup failed:', err.code || '', err.message);
        process.exit(1);
    });
}

module.exports = { setupDatabase };
