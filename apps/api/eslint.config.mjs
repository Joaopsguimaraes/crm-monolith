import nodeConfig from '@crm/eslint-config/node';

export default [
  {
    ignores: ['eslint.config.mjs', 'vitest.config.ts'],
  },
  ...nodeConfig,
];
