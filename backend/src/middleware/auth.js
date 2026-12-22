const jwt = require('jsonwebtoken');
const config = require('../config');
const ApiError = require('../utils/ApiError');

function createToken(user) {
    return jwt.sign({ sub: String(user.id), email: user.email }, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn,
    });
}

// Requires header "Authorization: Bearer <token>" and sets req.user = { id, email }
function requireAuth(req, res, next) {
    const header = req.get('Authorization') || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token)
        return next(new ApiError(401, 'Login required. Send header Authorization: Bearer <token>'));

    try {
        const payload = jwt.verify(token, config.jwtSecret);
        req.user = { id: Number(payload.sub), email: payload.email };
        next();
    }
    catch (err) {
        const message = err.name === 'TokenExpiredError'
            ? 'Session expired, please log in again'
            : 'Invalid login token';
        next(new ApiError(401, message));
    }
}

module.exports = { createToken, requireAuth };
