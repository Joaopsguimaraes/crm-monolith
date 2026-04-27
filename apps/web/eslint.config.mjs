import reactConfig from '@crm/eslint-config/react';

export default [
  {
    ignores: [
      'eslint.config.mjs',
      'vite.config.ts',
      'vitest.config.ts',
      'tailwind.config.ts',
      'postcss.config.cjs',
    ],
  },
  ...reactConfig,
];
