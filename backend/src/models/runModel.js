const pool = require('../db/pool');

function toRun(row, withResult) {
    const run = {
        id: row.id,
        traceId: row.trace_id,
        category: row.category,
        algorithm: row.algorithm,
        input: row.input,
        summary: row.result && row.result.summary,
        createdAt: row.created_at,
    };
    if (withResult)
        run.result = row.result;
    return run;
}

async function createRun({ userId, traceId = null, category, algorithm, input, result }) {
    const [res] = await pool.execute(
        `INSERT INTO simulation_runs (user_id, trace_id, category, algorithm, input, result)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, traceId, category, algorithm, JSON.stringify(input), JSON.stringify(result)]
    );
    return res.insertId;
}

// Newest first. Summary only, the full step list comes from findRun.
async function listRuns(userId, { category, limit = 20, offset = 0 } = {}) {
    let sql = 'SELECT * FROM simulation_runs WHERE user_id = ?';
    const params = [userId];

    if (category) {
        sql += ' AND category = ?';
        params.push(category);
    }

    sql += ` ORDER BY created_at DESC, id DESC LIMIT ${Number(limit)} OFFSET ${Number(offset)}`;

    const [rows] = await pool.execute(sql, params);
    return rows.map((row) => toRun(row, false));
}

async function findRun(userId, id) {
    const [rows] = await pool.execute(
        'SELECT * FROM simulation_runs WHERE id = ? AND user_id = ?', [id, userId]);
    return rows.length ? toRun(rows[0], true) : null;
}

async function deleteRun(userId, id) {
    const [res] = await pool.execute(
        'DELETE FROM simulation_runs WHERE id = ? AND user_id = ?', [id, userId]);
    return res.affectedRows > 0;
}

module.exports = { createRun, listRuns, findRun, deleteRun };
