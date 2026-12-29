// Real responses from the C++ core (see backend/docs/API.md), used by the tests.

export const allocationResult = {
    runId: 12,
    algorithm: 'first-fit',
    allocations: [
        { process: 1, size: 212, allocated: true, block: 2, blockRemaining: 288 },
        { process: 2, size: 417, allocated: true, block: 5, blockRemaining: 183 },
        { process: 3, size: 112, allocated: true, block: 2, blockRemaining: 176 },
        { process: 4, size: 426, allocated: false, block: null, blockRemaining: null },
    ],
    initialBlocks: [100, 500, 200, 300, 600],
    finalBlocks: [100, 176, 200, 300, 183],
    summary: {
        allocatedProcesses: 3,
        unallocatedProcesses: 1,
        totalFreeMemory: 959,
        largestFreeBlock: 300,
        externalFragmentation: 659,
    },
};

export const replacementResult = {
    runId: 13,
    algorithm: 'fifo',
    frameCount: 3,
    steps: [
        { step: 1, page: 7, frames: [7, null, null], hit: false, evicted: null },
        { step: 2, page: 0, frames: [7, 0, null], hit: false, evicted: null },
        { step: 3, page: 1, frames: [7, 0, 1], hit: false, evicted: null },
        { step: 4, page: 2, frames: [2, 0, 1], hit: false, evicted: 7 },
        { step: 5, page: 0, frames: [2, 0, 1], hit: true, evicted: null },
    ],
    summary: { totalReferences: 5, hits: 1, faults: 4, hitRatio: 0.2, faultRatio: 0.8 },
};

export const pagingInput = { pageSize: '100', frameCount: '4', pageTable: '2 -1 0 3', tlbSize: '2', addresses: '50 150 999' };

export const pagingResult = {
    runId: 14,
    algorithm: 'paging',
    pageSize: 100,
    frameCount: 4,
    pageCount: 4,
    tlbSize: 2,
    translations: [
        { logicalAddress: 50, page: 0, offset: 50, valid: true, tlbHit: true, pageFault: false, frame: 2, physicalAddress: 250 },
        { logicalAddress: 150, page: 1, offset: 50, valid: true, tlbHit: false, pageFault: true, frame: null, physicalAddress: null },
        { logicalAddress: 999, page: 9, offset: 99, valid: false, tlbHit: false, pageFault: false, frame: null, physicalAddress: null },
    ],
    summary: { totalAddresses: 3, tlbHits: 1, tlbMisses: 1, pageFaults: 1, invalidAddresses: 1, tlbHitRatio: 0.5 },
};

export const beladyCompare = {
    algorithm: 'fifo',
    totalReferences: 12,
    results: [
        { frames: 1, faults: 12, hits: 0 },
        { frames: 2, faults: 12, hits: 0 },
        { frames: 3, faults: 9, hits: 3 },
        { frames: 4, faults: 10, hits: 2 },
        { frames: 5, faults: 5, hits: 7 },
    ],
    beladyAnomaly: true,
    anomalies: [{ fromFrames: 3, toFrames: 4 }],
};

// A fetch Response like object.
export function jsonResponse(body, status = 200) {
    return Promise.resolve({
        ok: status >= 200 && status < 300,
        status,
        json: () => Promise.resolve(body),
    });
}
