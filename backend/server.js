const app = require('./src/app');
const config = require('./src/config');

app.listen(config.port, () => {
    console.log(`MemLab backend running on http://localhost:${config.port}`);
    console.log(`Using OS core: ${config.memlabBinary}`);
});
