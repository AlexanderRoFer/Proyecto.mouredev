const port = Number(process.env.PORT || 3000);
const jsonBodyLimit = process.env.JSON_BODY_LIMIT || '100kb';

module.exports = {
  port,
  jsonBodyLimit,
  nodeEnv: process.env.NODE_ENV || 'development'
};
