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

module.exports = { validateReplacement, LIMITS };
