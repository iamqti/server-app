require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  authToken: process.env.AUTH_TOKEN || 'dev-token',
  ownerLogin: process.env.OWNER_LOGIN || 'dev-login',
  ownerFullName: process.env.OWNER_FULLNAME || 'Dev User',
};
