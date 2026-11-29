const { v4: uuidv4 } = require('uuid');
const db = require('./db');

function rowToTask(row) {
  return {
    id: row.id,
    ownerLogin: row.owner_login,
    title: row.title,
    done: row.done,
    runId: row.run_id,
    createdAt: row.created_at.toISOString(),
  };
}

async function createTask({ title, runId, ownerLogin }) {
  const { rows } = await db.query(
    `INSERT INTO tasks (id, owner_login, title, done, run_id)
     VALUES ($1, $2, $3, false, $4)
     RETURNING *`,
    [uuidv4(), ownerLogin, title, runId],
  );
  return rowToTask(rows[0]);
}

async function listByRunId(ownerLogin, runId) {
  const { rows } = await db.query(
    `SELECT * FROM tasks WHERE owner_login = $1 AND run_id = $2 ORDER BY created_at ASC`,
    [ownerLogin, runId],
  );
  return rows.map(rowToTask);
}

async function getById(ownerLogin, id) {
  const { rows } = await db.query(
    `SELECT * FROM tasks WHERE owner_login = $1 AND id = $2`,
    [ownerLogin, id],
  );
  return rows[0] ? rowToTask(rows[0]) : null;
}

async function updateById(ownerLogin, id, patch) {
  const fields = [];
  const values = [];
  let i = 1;
  if ('title' in patch) {
    fields.push(`title = $${i++}`);
    values.push(patch.title);
  }
  if ('done' in patch) {
    fields.push(`done = $${i++}`);
    values.push(patch.done);
  }
  values.push(ownerLogin, id);

  const { rows } = await db.query(
    `UPDATE tasks SET ${fields.join(', ')}
     WHERE owner_login = $${i++} AND id = $${i++}
     RETURNING *`,
    values,
  );
  return rows[0] ? rowToTask(rows[0]) : null;
}

async function deleteById(ownerLogin, id) {
  const { rowCount } = await db.query(
    `DELETE FROM tasks WHERE owner_login = $1 AND id = $2`,
    [ownerLogin, id],
  );
  return rowCount > 0;
}

module.exports = { createTask, listByRunId, getById, updateById, deleteById };
