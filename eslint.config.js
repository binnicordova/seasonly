// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const eslintConfigPrettier = require('eslint-config-prettier/flat');

// Layer boundaries (docs/architecture.md "The dependency rule"). Dependencies point inward.
const framework = (message) => ({
  group: ['react', 'react/*', 'react-native', 'react-native-*', '@react-native-*/*', 'expo', 'expo-*', '@expo/*'],
  message,
});
const layer = (name, message) => ({ group: [`**/${name}`, `**/${name}/**`], message });
const boundary = (files, patterns) => ({ files, rules: { 'no-restricted-imports': ['error', { patterns }] } });

module.exports = defineConfig([
  expoConfig,
  eslintConfigPrettier,
  {
    ignores: ['dist/*', 'dist-check/*'],
  },
  boundary(
    ['src/domain/**'],
    [
      framework('domain is pure TypeScript: no React, React Native or Expo.'),
      layer('application', 'domain must not depend on application.'),
      layer('infrastructure', 'domain must not depend on infrastructure.'),
      layer('ui', 'domain must not depend on ui.'),
    ],
  ),
  boundary(
    ['src/application/**'],
    [
      framework('application must not import React, React Native or Expo. Declare a port instead.'),
      layer('infrastructure', 'application must not import adapters. Inject them through a port.'),
      layer('ui', 'application must not depend on ui.'),
    ],
  ),
  boundary(['src/infrastructure/**'], [layer('ui', 'infrastructure must not depend on ui.')]),
  boundary(
    ['src/ui/**'],
    [
      {
        group: ['**/infrastructure/**', '!**/infrastructure/composition'],
        message: 'ui reaches adapters only through infrastructure/composition (via AppProvider).',
      },
    ],
  ),
  boundary(
    ['src/app/**'],
    [
      layer('domain', 'Route files stay thin: render a ui/screens component.'),
      layer('application', 'Route files stay thin: render a ui/screens component.'),
      layer('infrastructure', 'Route files stay thin: render a ui/screens component.'),
      { group: ['react-native', 'react-native-*'], message: 'Route files stay thin: no UI code here.' },
    ],
  ),
  {
    // jest.mock() factories and isolated per-test module loading require CommonJS require().
    files: ['__tests__/**', '**/*.test.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
]);
