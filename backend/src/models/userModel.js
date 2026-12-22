const pool = require('../db/pool');

// Never return password_hash outside this file except for login checks
function toUser(row) {
    return { id: row.id, name: row.name, email: row.email, createdAt: row.created_at };
}

async function createUser({ name, email, passwordHash }) {
    const [result] = await pool.execute(
        'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
        [name, email, passwordHash]
    );
    return findById(result.insertId);
}

async function findById(id) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return rows.length ? toUser(rows[0]) : null;
}

// Includes passwordHash so the login route can compare it
async function findByEmailWithPassword(email) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows.length ? { ...toUser(rows[0]), passwordHash: rows[0].password_hash } : null;
}

module.exports = { createUser, findById, findByEmailWithPassword };
