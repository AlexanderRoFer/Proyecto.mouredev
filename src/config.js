const env = process.env;

module.exports = {
  port: Number(env.PORT) || 3000,
  jsonLimit: env.JSON_LIMIT || '1mb'
};
