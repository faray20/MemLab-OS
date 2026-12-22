const express = require('express');
const cors = require('cors');
const config = require('./config');
const apiRoutes = require('./routes');

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

app.use('/api', apiRoutes);

module.exports = app;
