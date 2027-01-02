const path = require('path');

// Load settings from backend/.env (see .env.example)
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const binaryName = process.platform === 'win32' ? 'memlab.exe' : 'memlab';
const isProduction = process.env.NODE_ENV === 'production';

// Values pasted into a hosting dashboard can carry spaces, line breaks or
// invisible characters that break the DB hostname lookup, so strip them.
const clean = (value) => (value || '').replace(/[\s\u200B-\u200D\uFEFF]/g, '');

if (isProduction && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in production');
}

module.exports = {
    port: Number(process.env.PORT) || 5000,

    // Compiled C++ OS core (build it with `make` inside os-core/)
    memlabBinary: process.env.MEMLAB_BIN ||
        path.resolve(__dirname, '..', '..', 'os-core', binaryName),

    // Kill the C++ process if it runs longer than this
    coreTimeoutMs: Number(process.env.CORE_TIMEOUT_MS) || 5000,

    // Frontend origin allowed by CORS ('*' allows any origin)
    corsOrigin: process.env.CORS_ORIGIN || '*',

    db: {
        host: clean(process.env.DB_HOST) || 'localhost',
        port: Number(clean(process.env.DB_PORT)) || 3306,
        user: clean(process.env.DB_USER) || 'root',
        password: process.env.DB_PASSWORD || '',
        database: clean(process.env.DB_NAME) || 'memlab',
        // MySQL 8 login over a non-TLS connection needs this. Only enable it when
        // the database is on this machine or a private network.
        allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true',
        // Cloud databases (for example TiDB Cloud) need an encrypted connection.
        ...(clean(process.env.DB_SSL) === 'true' && {
            ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
        }),
    },

    jwtSecret: process.env.JWT_SECRET || 'memlab-dev-secret-change-me',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
};
