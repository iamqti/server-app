const express = require('express');
const config = require('../config');
const store = require('../store');
const {
  isValidTitle,
  isValidRunId,
  isValidDone,
  isValidUUID,
  hasOnlyKeys,
} = require('../validators');

const router = express.Router();

function badRequest(res, message) {
  return res.status(400).json({ error: message });
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

router.post('/', async (req, res, next) => {
  const body = req.body;
  if (!isPlainObject(body)) return badRequest(res, 'body must be a JSON object');
  if (!hasOnlyKeys(body, ['title', 'runId'])) return badRequest(res, 'unexpected fields');
  if (!isValidTitle(body.title)) return badRequest(res, 'invalid title');
  if (!isValidRunId(body.runId)) return badRequest(res, 'invalid runId');

  try {
    const task = await store.createTask({
      title: body.title.trim(),
      runId: body.runId,
      ownerLogin: config.ownerLogin,
    });
    res.status(201).json(task);
  } catch (err) {
    next(err);
  }
});

router.get('/', async (req, res, next) => {
  const { runId } = req.query;
  if (!isValidRunId(runId)) return badRequest(res, 'missing or invalid runId');

  try {
    const list = await store.listByRunId(config.ownerLogin, runId);
    res.status(200).json(list);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  if (!isValidUUID(req.params.id)) return badRequest(res, 'invalid id');

  try {
    const task = await store.getById(config.ownerLogin, req.params.id);
    if (!task) return res.status(404).json({ error: 'not found' });
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  if (!isValidUUID(req.params.id)) return badRequest(res, 'invalid id');

  const body = req.body;
  if (!isPlainObject(body)) return badRequest(res, 'body must be a JSON object');
  if (Object.keys(body).length === 0 || !hasOnlyKeys(body, ['title', 'done'])) {
    return badRequest(res, 'expected title and/or done');
  }

  const patch = {};
  if ('title' in body) {
    if (!isValidTitle(body.title)) return badRequest(res, 'invalid title');
    patch.title = body.title.trim();
  }
  if ('done' in body) {
    if (!isValidDone(body.done)) return badRequest(res, 'invalid done');
    patch.done = body.done;
  }

  try {
    const task = await store.updateById(config.ownerLogin, req.params.id, patch);
    if (!task) return res.status(404).json({ error: 'not found' });
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  if (!isValidUUID(req.params.id)) return badRequest(res, 'invalid id');

  try {
    const deleted = await store.deleteById(config.ownerLogin, req.params.id);
    if (!deleted) return res.status(404).json({ error: 'not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
