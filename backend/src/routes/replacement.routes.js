const express = require('express');
const memlab = require('../services/memlabService');
const simulations = require('../services/simulationService');
const { requireAuth } = require('../middleware/auth');
const { validate, checkAlgorithm } = require('../middleware/validate');
const { validateReplacement, validateCompare } = require('../validators/replacement.validator');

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

// POST /api/replacement/:algorithm/compare  (login required)
// Runs the same reference string for each frame count from minFrames to maxFrames.
// Body: { "references": [1,2,3,4,1,2,5,1,2,3,4,5], "minFrames": 1, "maxFrames": 5 }
router.post(
    '/:algorithm/compare',
    requireAuth,
    checkReplacement,
    validate(validateCompare),
    async (req, res) => {
        const { references, minFrames, maxFrames } = req.body;
        const results = [];

        for (let frames = minFrames; frames <= maxFrames; frames++) {
            const run = await memlab.runReplacement(req.params.algorithm, { frames, references });
            results.push({ frames, faults: run.summary.faults, hits: run.summary.hits });
        }

        // Belady's anomaly: one more frame but more faults
        const anomalies = [];
        for (let i = 1; i < results.length; i++) {
            if (results[i].faults > results[i - 1].faults)
                anomalies.push({ fromFrames: results[i - 1].frames, toFrames: results[i].frames });
        }

        res.json({
            success: true,
            data: {
                algorithm: req.params.algorithm,
                totalReferences: references.length,
                results,
                beladyAnomaly: anomalies.length > 0,
                anomalies,
            },
        });
    }
);

module.exports = router;
