// Error with an HTTP status code and optional list of field problems.
class ApiError extends Error {
    constructor(status, message, details) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        if (details)
            this.details = details;
    }
}

module.exports = ApiError;
