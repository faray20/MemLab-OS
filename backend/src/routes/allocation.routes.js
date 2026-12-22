const express = require('express');
const memlab = require('../services/memlabService');

const router = express.Router();

// GET /api/allocation - supported algorithms
router.get('/', (req, res) => {
    res.json({ success: true, data: { algorithms: memlab.ALLOCATION_ALGORITHMS } });
});

// POST /api/allocation/:algorithm
// Body: { "blocks": [100, 500, 200], "processes": [212, 417] }
router.post('/:algorithm', async (req, res) => {
    const data = await memlab.runAllocation(req.params.algorithm, req.body);
    res.json({ success: true, data });
});

module.exports = router;
