const pool = require('../db/pool');

function toTrace(row) {
    return {
        id: row.id,
        name: row.name,
        category: row.category,
        input: row.input,
        createdAt: row.created_at,
    };
}

async function createTrace({ userId, name, category, input }) {
    const [res] = await pool.execute(
        'INSERT INTO traces (user_id, name, category, input) VALUES (?, ?, ?, ?)',
        [userId, name, category, JSON.stringify(input)]
    );
    return findTrace(userId, res.insertId);
}

async function listTraces(userId, category) {
    let sql = 'SELECT * FROM traces WHERE user_id = ?';
    const params = [userId];

    if (category) {
        sql += ' AND category = ?';
        params.push(category);
    }

    const [rows] = await pool.execute(sql + ' ORDER BY created_at DESC, id DESC', params);
    return rows.map(toTrace);
}

async function findTrace(userId, id) {
    const [rows] = await pool.execute(
        'SELECT * FROM traces WHERE id = ? AND user_id = ?', [id, userId]);
    return rows.length ? toTrace(rows[0]) : null;
}

async function deleteTrace(userId, id) {
    const [res] = await pool.execute(
        'DELETE FROM traces WHERE id = ? AND user_id = ?', [id, userId]);
    return res.affectedRows > 0;
}

module.exports = { createTrace, listTraces, findTrace, deleteTrace };
