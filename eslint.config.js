// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*', '.expo/*'],
  },
  {
    // Runtime import cycles break module init on web and native (Jest misses
    // them), so they fail lint. Type-only imports are ignored.
    rules: { 'import/no-cycle': ['error', { ignoreExternal: true }] },
  },
  {
    // Text comes from '@/shared/ui', which caps the system font scale.
    ignores: ['src/shared/ui/Text/Text.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Text'],
              message: "Use Text from '@/shared/ui': it caps the system font scale.",
            },
          ],
        },
      ],
    },
  },
]);
