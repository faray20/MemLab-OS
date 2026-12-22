const { runCore } = require('./cppRunner');

const ALLOCATION_ALGORITHMS = ['first-fit', 'best-fit', 'worst-fit', 'next-fit'];
const REPLACEMENT_ALGORITHMS = ['fifo', 'lru', 'optimal', 'clock'];

// Checks that the C++ executable exists and responds.
function checkCore() {
    return runCore('ping');
}

function runAllocation(algorithm, { blocks, processes }) {
    return runCore(algorithm, { blocks, processes });
}

function runPaging({ pageSize, frameCount, pageTable, tlbSize, addresses }) {
    return runCore('paging', {
        'page-size': pageSize,
        frames: frameCount,
        'page-table': pageTable,
        'tlb-size': tlbSize,
        addresses,
    });
}

function runReplacement(algorithm, { frames, references }) {
    return runCore(algorithm, { frames, references });
}

module.exports = {
    ALLOCATION_ALGORITHMS,
    REPLACEMENT_ALGORITHMS,
    checkCore,
    runAllocation,
    runPaging,
    runReplacement,
};
