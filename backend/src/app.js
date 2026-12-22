const express = require('express');
const cors = require('cors');
const config = require('./config');
const memlab = require('./services/memlabService');

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

// Checks the server and the C++ OS core
app.get('/api/health', async (req, res) => {
    const core = await memlab.checkCore();
    res.json({ success: true, data: { server: 'ok', core: core.message } });
});

module.exports = app;
