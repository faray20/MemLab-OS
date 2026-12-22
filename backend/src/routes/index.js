const express = require('express');
const pool = require('../db/pool');
const memlab = require('../services/memlabService');
const authRoutes = require('./auth.routes');
const allocationRoutes = require('./allocation.routes');
const pagingRoutes = require('./paging.routes');
const replacementRoutes = require('./replacement.routes');
const runsRoutes = require('./runs.routes');
const tracesRoutes = require('./traces.routes');

const router = express.Router();

// GET /api - list of available endpoints
router.get('/', (req, res) => {
    res.json({
        success: true,
        data: {
            name: 'MemLab API',
            endpoints: [
                'GET    /api/health',
                'POST   /api/auth/signup',
                'POST   /api/auth/login',
                'GET    /api/auth/me',
                'GET    /api/allocation',
                'POST   /api/allocation/:algorithm',
                'POST   /api/paging',
                'GET    /api/replacement',
                'POST   /api/replacement/:algorithm',
                'POST   /api/replacement/:algorithm/compare',
                'GET    /api/runs',
                'GET    /api/runs/:id',
                'DELETE /api/runs/:id',
                'GET    /api/traces',
                'POST   /api/traces',
                'POST   /api/traces/upload',
                'GET    /api/traces/:id',
                'DELETE /api/traces/:id',
                'POST   /api/traces/:id/run',
            ],
        },
    });
});

// GET /api/health - checks the server, the C++ OS core and the database
router.get('/health', async (req, res) => {
    const core = await memlab.checkCore();
    await pool.query('SELECT 1');
    res.json({ success: true, data: { server: 'ok', core: core.message, database: 'ok' } });
});

router.use('/auth', authRoutes);
router.use('/allocation', allocationRoutes);
router.use('/paging', pagingRoutes);
router.use('/replacement', replacementRoutes);
router.use('/runs', runsRoutes);
router.use('/traces', tracesRoutes);

module.exports = router;
