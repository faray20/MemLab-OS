const express = require('express');
const memlab = require('../services/memlabService');
const { validate, checkAlgorithm } = require('../middleware/validate');
const { validateReplacement } = require('../validators/replacement.validator');

const router = express.Router();

// GET /api/replacement - supported algorithms
router.get('/', (req, res) => {
    res.json({ success: true, data: { algorithms: memlab.REPLACEMENT_ALGORITHMS } });
});

// POST /api/replacement/:algorithm
// Body: { "frames": 3, "references": [7, 0, 1, 2, 0, 3] }
router.post(
    '/:algorithm',
    checkAlgorithm(memlab.REPLACEMENT_ALGORITHMS, 'page replacement'),
    validate(validateReplacement),
    async (req, res) => {
        const data = await memlab.runReplacement(req.params.algorithm, req.body);
        res.json({ success: true, data });
    }
);

module.exports = router;
