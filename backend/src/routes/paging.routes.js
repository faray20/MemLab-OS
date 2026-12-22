const express = require('express');
const memlab = require('../services/memlabService');

const router = express.Router();

// POST /api/paging
// Body: { "pageSize": 100, "frameCount": 4, "pageTable": [2, -1, 0, 3],
//         "tlbSize": 2, "addresses": [50, 150, 250] }
router.post('/', async (req, res) => {
    const data = await memlab.runPaging(req.body);
    res.json({ success: true, data });
});

module.exports = router;
