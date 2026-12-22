const express = require('express');
const simulations = require('../services/simulationService');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { validatePaging } = require('../validators/paging.validator');

const router = express.Router();

// POST /api/paging  (login required, result is saved)
// Body: { "pageSize": 100, "frameCount": 4, "pageTable": [2, -1, 0, 3],
//         "tlbSize": 2, "addresses": [50, 150, 250] }
router.post('/', requireAuth, validate(validatePaging), async (req, res) => {
    const data = await simulations.runAndSave({
        userId: req.user.id,
        category: 'paging',
        algorithm: 'paging',
        input: req.body,
    });
    res.json({ success: true, data });
});

module.exports = router;
