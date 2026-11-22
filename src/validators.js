const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const RUNID_RE = /^[A-Za-z0-9_-]{1,64}$/;

function isValidTitle(title) {
  return typeof title === 'string' && title.trim().length >= 1 && title.trim().length <= 200;
}

function isValidRunId(runId) {
  return typeof runId === 'string' && RUNID_RE.test(runId);
}

function isValidDone(done) {
  return typeof done === 'boolean';
}

function isValidUUID(id) {
  return typeof id === 'string' && UUID_RE.test(id);
}

function hasOnlyKeys(obj, allowed) {
  return Object.keys(obj).every((k) => allowed.includes(k));
}

module.exports = { isValidTitle, isValidRunId, isValidDone, isValidUUID, hasOnlyKeys };
