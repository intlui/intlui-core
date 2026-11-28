import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/dist-portable/**',
      '**/build/**',
      '**/coverage/**',
      '**/.next/**',
      '**/captures/**',
      '**/test-output/**',
    ],
  },
  {
    files: ['**/*.{js,mjs,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      ...js.configs.recommended.rules,
      // Empty catch blocks deliberately isolate telemetry and cleanup failures.
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none', varsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['**/*.jsx'],
    rules: {
      // Core ESLint does not count component names in JSX as variable references.
      // React-specific linting can be added separately; JSX still gets error checks.
      'no-unused-vars': 'off',
    },
  },
];
