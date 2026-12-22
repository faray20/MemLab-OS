const express = require('express');
const bcrypt = require('bcryptjs');
const users = require('../models/userModel');
const ApiError = require('../utils/ApiError');
const { validate } = require('../middleware/validate');
const { createToken, requireAuth } = require('../middleware/auth');
const { validateSignup, validateLogin } = require('../validators/auth.validator');

const router = express.Router();

const SALT_ROUNDS = 10;

// POST /api/auth/signup
// Body: { "name": "Ali", "email": "ali@example.com", "password": "secret123" }
router.post('/signup', validate(validateSignup), async (req, res) => {
    const { name, email, password } = req.body;

    if (await users.findByEmailWithPassword(email))
        throw new ApiError(409, 'An account with this email already exists');

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await users.createUser({ name, email, passwordHash });

    res.status(201).json({ success: true, data: { user, token: createToken(user) } });
});

// POST /api/auth/login
// Body: { "email": "ali@example.com", "password": "secret123" }
router.post('/login', validate(validateLogin), async (req, res) => {
    const { email, password } = req.body;
    const found = await users.findByEmailWithPassword(email);

    // Same message for unknown email and wrong password
    if (!found || !(await bcrypt.compare(password, found.passwordHash)))
        throw new ApiError(401, 'Invalid email or password');

    const { passwordHash, ...user } = found;
    res.json({ success: true, data: { user, token: createToken(user) } });
});

// GET /api/auth/me - the logged in user
router.get('/me', requireAuth, async (req, res) => {
    const user = await users.findById(req.user.id);
    if (!user)
        throw new ApiError(401, 'Account no longer exists');
    res.json({ success: true, data: { user } });
});

module.exports = router;
