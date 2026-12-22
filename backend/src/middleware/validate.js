const ApiError = require('../utils/ApiError');

function isPlainObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

// Runs a validator on req.body. On success req.body is replaced with the
// cleaned values; on failure a 400 error lists every problem found.
function validate(validator) {
    return (req, res, next) => {
        if (!isPlainObject(req.body)) {
            return next(new ApiError(400, 'Request body must be a JSON object', [
                { field: 'body', message: 'Send JSON with header Content-Type: application/json' },
            ]));
        }

        const { errors, value } = validator(req.body);

        if (errors.length > 0)
            return next(new ApiError(400, 'Invalid input', errors));

        req.body = value;
        next();
    };
}

// Rejects unknown algorithm names in the URL with 404.
function checkAlgorithm(algorithms, kind) {
    return (req, res, next) => {
        if (!algorithms.includes(req.params.algorithm)) {
            return next(new ApiError(404, `Unknown ${kind} algorithm '${req.params.algorithm}'`, [
                { field: 'algorithm', message: `Use one of: ${algorithms.join(', ')}` },
            ]));
        }
        next();
    };
}

module.exports = { validate, checkAlgorithm };
