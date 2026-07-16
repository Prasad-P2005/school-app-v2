// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    rules: {
      // Tabler icons are imported per-file via the package `exports` subpaths
      // (keeps the bundle small). The eslint import resolver doesn't follow
      // exports maps, but TypeScript and Metro resolve them correctly.
      'import/no-unresolved': ['error', { ignore: ['^@tabler/icons-react-native/'] }],
    },
  },
]);
