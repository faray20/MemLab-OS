const express = require('express');
const multer = require('multer');
const memlab = require('../services/memlabService');
const simulations = require('../services/simulationService');
const traces = require('../models/traceModel');
const ApiError = require('../utils/ApiError');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { toInt } = require('../validators/common');
const { validateTrace, validateInput, readName, CATEGORIES } = require('../validators/trace.validator');

const router = express.Router();

const ALGORITHMS = {
    allocation: memlab.ALLOCATION_ALGORITHMS,
    paging: ['paging'],
    replacement: memlab.REPLACEMENT_ALGORITHMS,
};

// Reference string files: plain text, up to 16 KB, kept in memory only
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 16 * 1024, files: 1 },
    fileFilter: (req, file, cb) => {
        const ok = /\.(txt|csv)$/i.test(file.originalname) || file.mimetype.startsWith('text/');
        cb(ok ? null : new ApiError(400, 'Upload a .txt or .csv file'), ok);
    },
});

router.use(requireAuth);

async function findOwnTrace(req) {
    const id = toInt(req.params.id);
    const trace = Number.isSafeInteger(id) && id > 0
        ? await traces.findTrace(req.user.id, id)
        : null;
    if (!trace)
        throw new ApiError(404, 'Trace not found');
    return trace;
}

// GET /api/traces?category=replacement - the user's saved traces
router.get('/', async (req, res) => {
    const { category } = req.query;
    if (category !== undefined && !CATEGORIES.includes(category)) {
        throw new ApiError(400, 'Invalid query', [
            { field: 'category', message: `Use one of: ${CATEGORIES.join(', ')}` },
        ]);
    }
    res.json({ success: true, data: { traces: await traces.listTraces(req.user.id, category) } });
});

// POST /api/traces - save an input to run later
// Body: { "name": "Textbook", "category": "replacement", "input": { "frames": 3, "references": [7, 0, 1] } }
router.post('/', validate(validateTrace), async (req, res) => {
    const trace = await traces.createTrace({ userId: req.user.id, ...req.body });
    res.status(201).json({ success: true, data: { trace } });
});

// POST /api/traces/upload - upload a reference string file (multipart/form-data)
// Fields: file (.txt with page numbers separated by spaces, commas or new lines),
//         frames (number), name (optional, defaults to the file name)
router.post('/upload', upload.single('file'), async (req, res) => {
    if (!req.file)
        throw new ApiError(400, 'No file uploaded', [{ field: 'file', message: 'Send the file in field "file"' }]);

    const errors = [];
    const fields = req.body || {};
    const name = readName(fields.name || req.file.originalname, errors);
    const input = validateInput('replacement', {
        frames: fields.frames,
        references: req.file.buffer.toString('utf8'),
    }, errors);

    if (errors.length)
        throw new ApiError(400, 'Invalid input', errors);

    const trace = await traces.createTrace({ userId: req.user.id, name, category: 'replacement', input });
    res.status(201).json({ success: true, data: { trace } });
});

// GET /api/traces/:id
router.get('/:id', async (req, res) => {
    res.json({ success: true, data: { trace: await findOwnTrace(req) } });
});

// DELETE /api/traces/:id
router.delete('/:id', async (req, res) => {
    const trace = await findOwnTrace(req);
    await traces.deleteTrace(req.user.id, trace.id);
    res.json({ success: true, data: { deleted: true } });
});

// POST /api/traces/:id/run - run a saved trace; the result is saved as a run
// Body: { "algorithm": "fifo" } plus optional overrides, e.g. { "frames": 4 }
router.post('/:id/run', async (req, res) => {
    const trace = await findOwnTrace(req);
    const { algorithm = trace.category === 'paging' ? 'paging' : undefined, ...overrides } = req.body || {};
    const allowed = ALGORITHMS[trace.category];

    if (!allowed.includes(algorithm)) {
        throw new ApiError(400, 'Invalid input', [
            { field: 'algorithm', message: `For ${trace.category} traces use one of: ${allowed.join(', ')}` },
        ]);
    }

    const errors = [];
    const input = validateInput(trace.category, { ...trace.input, ...overrides }, errors);
    if (errors.length)
        throw new ApiError(400, 'Invalid input', errors);

    const data = await simulations.runAndSave({
        userId: req.user.id,
        traceId: trace.id,
        category: trace.category,
        algorithm,
        input,
    });
    res.json({ success: true, data });
});

module.exports = router;
