const config = require('../config');

module.exports = function auth(req, res, next) {
  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token || token !== config.authToken) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  next();
};
