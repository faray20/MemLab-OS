const ApiError = require('../utils/ApiError');

// MySQL errors that mean the database cannot be reached or is not set up
const DB_UNAVAILABLE = new Set([
    'ECONNREFUSED', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST',
    'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR', 'ER_NO_SUCH_TABLE',
]);

// Any request that did not match a route
function notFound(req, res, next) {
    next(new ApiError(404, `Route ${req.method} ${req.originalUrl} not found`));
}

// Sends every error in the same format:
// { "success": false, "error": { "message": "...", "details": [...] } }
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    let status = err.status || err.statusCode || 500;
    let message = err.message;

    if (err.type === 'entity.parse.failed') {
        message = 'Request body is not valid JSON';
    }
    else if (err.type === 'entity.too.large') {
        message = 'Request body is too large';
    }
    else if (err.name === 'MulterError') {
        status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
        message = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (max 16 KB)' : err.message;
    }
    else if (err.code === 'ER_DUP_ENTRY') {
        status = 409;
        message = 'This record already exists';
    }
    else if (DB_UNAVAILABLE.has(err.code)) {
        console.error('Database error:', err.code, err.message);
        status = 503;
        message = 'Database is not available. Check the DB settings in backend/.env and run npm run db:setup';
    }
    else if (status >= 500) {
        console.error(err);
        if (status === 500)
            message = 'Internal server error';
    }

    const error = { message };
    if (err.details)
        error.details = err.details;

    res.status(status).json({ success: false, error });
}

module.exports = { notFound, errorHandler };
