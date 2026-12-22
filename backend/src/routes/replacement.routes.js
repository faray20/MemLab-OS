const express = require('express');
const memlab = require('../services/memlabService');
const simulations = require('../services/simulationService');
const { requireAuth } = require('../middleware/auth');
const { validate, checkAlgorithm } = require('../middleware/validate');
const { validateReplacement } = require('../validators/replacement.validator');

const router = express.Router();

const checkReplacement = checkAlgorithm(memlab.REPLACEMENT_ALGORITHMS, 'page replacement');

// GET /api/replacement - supported algorithms
router.get('/', (req, res) => {
    res.json({ success: true, data: { algorithms: memlab.REPLACEMENT_ALGORITHMS } });
});

// POST /api/replacement/:algorithm  (login required, result is saved)
// Body: { "frames": 3, "references": [7, 0, 1, 2, 0, 3] }
router.post(
    '/:algorithm',
    requireAuth,
    checkReplacement,
    validate(validateReplacement),
    async (req, res) => {
        const data = await simulations.runAndSave({
            userId: req.user.id,
            category: 'replacement',
            algorithm: req.params.algorithm,
            input: req.body,
        });
        res.json({ success: true, data });
    }
);

module.exports = router;
