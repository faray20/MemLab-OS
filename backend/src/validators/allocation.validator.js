const { MAX_INT, readIntList } = require('./common');

const LIMITS = {
    maxBlocks: 50,
    maxProcesses: 50,
};

// Body: { blocks: [100, 500, 200], processes: [212, 417] }
function validateAllocation(body) {
    const errors = [];

    const blocks = readIntList(body, 'blocks', {
        min: 1, max: MAX_INT, maxLength: LIMITS.maxBlocks, describe: 'memory block size',
    }, errors);

    const processes = readIntList(body, 'processes', {
        min: 1, max: MAX_INT, maxLength: LIMITS.maxProcesses, describe: 'process size',
    }, errors);

    return { errors, value: { blocks, processes } };
}

module.exports = { validateAllocation, LIMITS };
