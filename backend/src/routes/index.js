const express = require('express');
const memlab = require('../services/memlabService');
const allocationRoutes = require('./allocation.routes');
const pagingRoutes = require('./paging.routes');
const replacementRoutes = require('./replacement.routes');

const router = express.Router();

// GET /api - list of available endpoints
router.get('/', (req, res) => {
    res.json({
        success: true,
        data: {
            name: 'MemLab API',
            endpoints: [
                'GET  /api/health',
                'GET  /api/allocation',
                'POST /api/allocation/:algorithm',
                'POST /api/paging',
                'GET  /api/replacement',
                'POST /api/replacement/:algorithm',
            ],
        },
    });
});

// GET /api/health - checks the server and the C++ OS core
router.get('/health', async (req, res) => {
    const core = await memlab.checkCore();
    res.json({ success: true, data: { server: 'ok', core: core.message } });
});

router.use('/allocation', allocationRoutes);
router.use('/paging', pagingRoutes);
router.use('/replacement', replacementRoutes);

module.exports = router;
