const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;
const MAX_PASSWORD = 72;  // bcrypt only uses the first 72 bytes

function readText(body, field, errors) {
    const value = body[field];
    if (value === undefined || value === null || String(value).trim() === '') {
        errors.push({ field, message: `${field} is required` });
        return undefined;
    }
    if (typeof value !== 'string') {
        errors.push({ field, message: `${field} must be text` });
        return undefined;
    }
    return value;
}

function readEmail(body, errors) {
    const email = readText(body, 'email', errors);
    if (email === undefined)
        return undefined;

    const cleaned = email.trim().toLowerCase();
    if (cleaned.length > 255 || !EMAIL_PATTERN.test(cleaned)) {
        errors.push({ field: 'email', message: 'email must be a valid email address' });
        return undefined;
    }
    return cleaned;
}

// Body: { name, email, password }
function validateSignup(body) {
    const errors = [];

    let name = readText(body, 'name', errors);
    if (name !== undefined) {
        name = name.trim();
        if (name.length < 2 || name.length > 100) {
            errors.push({ field: 'name', message: 'name must be 2 to 100 characters' });
            name = undefined;
        }
    }

    const email = readEmail(body, errors);

    const password = readText(body, 'password', errors);
    if (password !== undefined &&
        (password.length < MIN_PASSWORD || Buffer.byteLength(password) > MAX_PASSWORD)) {
        errors.push({
            field: 'password',
            message: `password must be ${MIN_PASSWORD} to ${MAX_PASSWORD} characters`,
        });
    }

    return { errors, value: { name, email, password } };
}

// Body: { email, password }
function validateLogin(body) {
    const errors = [];
    const email = readEmail(body, errors);
    const password = readText(body, 'password', errors);
    return { errors, value: { email, password } };
}

module.exports = { validateSignup, validateLogin };
