const { MAX_INT, readInt, readIntList } = require('./common');

const LIMITS = {
    maxPageSize: 65536,
    maxFrames: 256,
    maxPages: 256,
    maxTlbSize: 64,
    maxAddresses: 100,
};

// Body: { pageSize: 100, frameCount: 4, pageTable: [2, -1, 0, 3],
//         tlbSize: 2, addresses: [50, 150, 250] }
// pageTable[i] is the frame holding page i, or -1 if the page is not in memory.
function validatePaging(body) {
    const errors = [];

    const pageSize = readInt(body, 'pageSize', 1, LIMITS.maxPageSize, errors);
    const frameCount = readInt(body, 'frameCount', 1, LIMITS.maxFrames, errors);
    const tlbSize = readInt(body, 'tlbSize', 0, LIMITS.maxTlbSize, errors);

    // Frame numbers can only be checked once frameCount is known to be valid
    const maxFrame = frameCount === undefined ? LIMITS.maxFrames - 1 : frameCount - 1;

    const pageTable = readIntList(body, 'pageTable', {
        min: -1, max: maxFrame, maxLength: LIMITS.maxPages,
        describe: 'frame number (-1 = not in memory)',
    }, errors);

    // Two pages cannot be loaded into the same frame
    if (pageTable) {
        const owner = new Map();
        pageTable.forEach((frame, page) => {
            if (frame === -1)
                return;
            if (owner.has(frame)) {
                errors.push({
                    field: `pageTable[${page}]`,
                    message: `frame ${frame} is already used by page ${owner.get(frame)}`,
                });
            }
            else {
                owner.set(frame, page);
            }
        });
    }

    const addresses = readIntList(body, 'addresses', {
        min: 0, max: MAX_INT, maxLength: LIMITS.maxAddresses, describe: 'logical address',
    }, errors);

    return { errors, value: { pageSize, frameCount, pageTable, tlbSize, addresses } };
}

module.exports = { validatePaging, LIMITS };
