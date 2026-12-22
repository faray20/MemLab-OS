// Shared helpers for the validators. Each helper adds problems to `errors`
// as { field, message } and returns the cleaned value (or undefined).

const MAX_INT = 2147483647;
const MAX_ITEM_ERRORS = 10;

// Accepts a number or a numeric string like "42".
function toInt(value) {
    if (typeof value === 'number')
        return Number.isInteger(value) ? value : NaN;
    if (typeof value === 'string' && /^\s*-?\d+\s*$/.test(value))
        return Number(value.trim());
    return NaN;
}

// Accepts an array, or a string like "7, 0, 1" or "7 0 1" (handy for forms).
function toList(value) {
    if (Array.isArray(value))
        return value;
    if (typeof value === 'string')
        return value.trim() === '' ? [] : value.trim().split(/[\s,]+/);
    return null;
}

function rangeMessage(min, max) {
    if (min === 1 && max === MAX_INT)
        return 'must be a positive whole number';
    if (min === 0 && max === MAX_INT)
        return 'must be a whole number of 0 or more';
    return `must be a whole number from ${min} to ${max}`;
}

function isMissing(value) {
    return value === undefined || value === null || value === '';
}

function readInt(body, field, min, max, errors) {
    const raw = body[field];

    if (isMissing(raw)) {
        errors.push({ field, message: `${field} is required` });
        return undefined;
    }

    const n = toInt(raw);

    if (!Number.isSafeInteger(n) || n < min || n > max) {
        errors.push({ field, message: `${field} ${rangeMessage(min, max)}` });
        return undefined;
    }

    return n;
}

function readIntList(body, field, { min, max, maxLength, describe }, errors) {
    const raw = body[field];

    if (isMissing(raw)) {
        errors.push({ field, message: `${field} is required` });
        return undefined;
    }

    const list = toList(raw);

    if (list === null) {
        errors.push({ field, message: `${field} must be an array of whole numbers` });
        return undefined;
    }

    if (list.length === 0) {
        errors.push({ field, message: `${field} must contain at least one value` });
        return undefined;
    }

    if (list.length > maxLength) {
        errors.push({ field, message: `${field} can contain at most ${maxLength} values` });
        return undefined;
    }

    const values = [];
    let itemErrors = 0;

    list.forEach((item, i) => {
        const n = toInt(item);

        if (Number.isSafeInteger(n) && n >= min && n <= max) {
            values.push(n);
        }
        else if (itemErrors++ < MAX_ITEM_ERRORS) {
            errors.push({
                field: `${field}[${i}]`,
                message: `${describe || 'value'} ${rangeMessage(min, max)} (got ${JSON.stringify(item)})`,
            });
        }
    });

    return itemErrors === 0 ? values : undefined;
}

module.exports = { MAX_INT, toInt, toList, readInt, readIntList };
