const memlab = require('./memlabService');
const runs = require('../models/runModel');

// Runs one simulation through the C++ core and stores the result for the user.
// input is already validated. Returns the core result plus the saved runId.
async function runAndSave({ userId, category, algorithm, input, traceId = null }) {
    let result;

    if (category === 'allocation')
        result = await memlab.runAllocation(algorithm, input);
    else if (category === 'paging')
        result = await memlab.runPaging(input);
    else
        result = await memlab.runReplacement(algorithm, input);

    const runId = await runs.createRun({ userId, traceId, category, algorithm, input, result });

    return { runId, ...result };
}

module.exports = { runAndSave };
