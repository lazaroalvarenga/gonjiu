const base = require('./base');

module.exports = {
  ...base,
  env: {
    node: true,
    es2022: true,
  },
  rules: {
    ...base.rules,
  },
};

