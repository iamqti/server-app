const express = require('express');
const config = require('../config');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({ login: config.ownerLogin, fullName: config.ownerFullName });
});

module.exports = router;
