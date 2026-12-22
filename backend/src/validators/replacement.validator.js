const { readInt, readIntList } = require('./common');

const LIMITS = {
    maxFrames: 20,
    maxReferences: 100,
    maxPageNumber: 999,
};

function readReferences(body, errors) {
    return readIntList(body, 'references', {
        min: 0, max: LIMITS.maxPageNumber, maxLength: LIMITS.maxReferences, describe: 'page number',
    }, errors);
}

// Body: { frames: 3, references: [7, 0, 1, 2, 0, 3] }
function validateReplacement(body) {
    const errors = [];

    const frames = readInt(body, 'frames', 1, LIMITS.maxFrames, errors);
    const references = readReferences(body, errors);

    return { errors, value: { frames, references } };
}

// Body: { references: [...], minFrames: 1, maxFrames: 6 }
// Used to compare fault counts for different frame counts (Belady's anomaly).
function validateCompare(body) {
    const errors = [];

    const references = readReferences(body, errors);
    const minFrames = readInt(body, 'minFrames', 1, LIMITS.maxFrames, errors);
    const maxFrames = readInt(body, 'maxFrames', 1, LIMITS.maxFrames, errors);

    if (minFrames !== undefined && maxFrames !== undefined && minFrames > maxFrames)
        errors.push({ field: 'maxFrames', message: 'maxFrames must be greater than or equal to minFrames' });

    return { errors, value: { references, minFrames, maxFrames } };
}

module.exports = { validateReplacement, validateCompare, LIMITS };
