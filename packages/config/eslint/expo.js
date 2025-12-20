const base = require('./base');

module.exports = {
  ...base,
  env: {
    'react-native/react-native': true,
    es2022: true,
  },
  plugins: [...base.plugins, 'react', 'react-hooks', 'react-native'],
  extends: [
    ...base.extends,
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:react-native/all',
  ],
  settings: {
    react: {
      version: 'detect',
    },
  },
  rules: {
    ...base.rules,
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
  },
};

