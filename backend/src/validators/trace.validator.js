const { validateAllocation } = require('./allocation.validator');
const { validatePaging } = require('./paging.validator');
const { validateReplacement } = require('./replacement.validator');

const INPUT_VALIDATORS = {
    allocation: validateAllocation,
    paging: validatePaging,
    replacement: validateReplacement,
};

const CATEGORIES = Object.keys(INPUT_VALIDATORS);

function readName(value, errors) {
    if (typeof value !== 'string' || value.trim() === '') {
        errors.push({ field: 'name', message: 'name is required' });
        return undefined;
    }
    if (value.trim().length > 100) {
        errors.push({ field: 'name', message: 'name can be at most 100 characters' });
        return undefined;
    }
    return value.trim();
}

// Checks a trace's input with the same rules as running it directly.
// Field names in errors are prefixed with "input." so the frontend can match them.
function validateInput(category, input, errors) {
    if (typeof input !== 'object' || input === null || Array.isArray(input)) {
        errors.push({ field: 'input', message: 'input must be an object' });
        return undefined;
    }

    const result = INPUT_VALIDATORS[category](input);
    result.errors.forEach((e) => errors.push({ field: `input.${e.field}`, message: e.message }));
    return result.errors.length ? undefined : result.value;
}

// Body: { name: "Belady example", category: "replacement",
//         input: { frames: 3, references: [1, 2, 3, 4, 1, 2, 5] } }
function validateTrace(body) {
    const errors = [];
    const name = readName(body.name, errors);
    const category = body.category;
    let input;

    if (!CATEGORIES.includes(category))
        errors.push({ field: 'category', message: `category must be one of: ${CATEGORIES.join(', ')}` });
    else
        input = validateInput(category, body.input, errors);

    return { errors, value: { name, category, input } };
}

module.exports = { validateTrace, validateInput, readName, CATEGORIES };
