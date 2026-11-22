const express = require('express');
const path = require('path');
const config = require('./config');
const auth = require('./middleware/auth');
const { DatabaseError } = require('./errors');
const loginRoute = require('./routes/login');
const authorRoute = require('./routes/author');
const tasksRoute = require('./routes/tasks');

const app = express();

app.use(express.json());

app.use('/login', loginRoute);

app.use('/api', auth);
app.use('/api/author', authorRoute);
app.use('/api/tasks', tasksRoute);

app.use(express.static(path.join(__dirname, '..', 'public')));

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ error: 'invalid json' });
  }
  if (err instanceof DatabaseError) {
    return res.status(503).json({ error: 'database unavailable' });
  }
  console.error(err);
  res.status(500).json({ error: 'internal error' });
});

app.listen(config.port, () => {
  console.log(`listening on http://localhost:${config.port}`);
});
