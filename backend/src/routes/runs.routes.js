const express = require('express');
const runs = require('../models/runModel');
const ApiError = require('../utils/ApiError');
const { requireAuth } = require('../middleware/auth');
const { toInt } = require('../validators/common');

const router = express.Router();

const CATEGORIES = ['allocation', 'paging', 'replacement'];

router.use(requireAuth);

function readId(req) {
    const id = toInt(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1)
        throw new ApiError(404, 'Run not found');
    return id;
}

// GET /api/runs?category=replacement&limit=20&offset=0 - the user's history, newest first
router.get('/', async (req, res) => {
    const { category } = req.query;
    const limit = req.query.limit === undefined ? 20 : toInt(req.query.limit);
    const offset = req.query.offset === undefined ? 0 : toInt(req.query.offset);
    const details = [];

    if (category !== undefined && !CATEGORIES.includes(category))
        details.push({ field: 'category', message: `Use one of: ${CATEGORIES.join(', ')}` });
    if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100)
        details.push({ field: 'limit', message: 'limit must be a whole number from 1 to 100' });
    if (!Number.isSafeInteger(offset) || offset < 0)
        details.push({ field: 'offset', message: 'offset must be a whole number of 0 or more' });

    if (details.length)
        throw new ApiError(400, 'Invalid query', details);

    const list = await runs.listRuns(req.user.id, { category, limit, offset });
    res.json({ success: true, data: { runs: list, limit, offset } });
});

// GET /api/runs/:id - one run with the full result (all steps)
router.get('/:id', async (req, res) => {
    const run = await runs.findRun(req.user.id, readId(req));
    if (!run)
        throw new ApiError(404, 'Run not found');
    res.json({ success: true, data: { run } });
});

// DELETE /api/runs/:id
router.delete('/:id', async (req, res) => {
    if (!(await runs.deleteRun(req.user.id, readId(req))))
        throw new ApiError(404, 'Run not found');
    res.json({ success: true, data: { deleted: true } });
});

module.exports = router;
