const { v4: uuidv4 } = require('uuid');

// Temporary in-memory data layer. Keep these five function signatures
// unchanged when swapping the bodies for real SQL queries later, so
// routes/tasks.js needs no changes.

let tasks = [];

async function createTask({ title, runId, ownerLogin }) {
  const task = {
    id: uuidv4(),
    ownerLogin,
    title,
    done: false,
    runId,
    createdAt: new Date().toISOString(),
  };
  tasks.push(task);
  return task;
}

async function listByRunId(ownerLogin, runId) {
  return tasks.filter((t) => t.ownerLogin === ownerLogin && t.runId === runId);
}

async function getById(ownerLogin, id) {
  return tasks.find((t) => t.ownerLogin === ownerLogin && t.id === id) || null;
}

async function updateById(ownerLogin, id, patch) {
  const task = await getById(ownerLogin, id);
  if (!task) return null;
  Object.assign(task, patch);
  return task;
}

async function deleteById(ownerLogin, id) {
  const index = tasks.findIndex((t) => t.ownerLogin === ownerLogin && t.id === id);
  if (index === -1) return false;
  tasks.splice(index, 1);
  return true;
}

module.exports = { createTask, listByRunId, getById, updateById, deleteById };
