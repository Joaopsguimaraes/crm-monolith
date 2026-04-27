import js from '@eslint/js';
import tseslint from 'typescript-eslint';

const localRules = {
  rules: {
    'single-export-per-file': {
      meta: {
        type: 'suggestion',
        docs: {
          description: 'Require files to expose at most one export.',
        },
        messages: {
          multipleExports: 'File has {{count}} exports. Keep one export per file.',
        },
        schema: [],
      },
      create(context) {
        const exports = [];

        const trackExports = (node, count = 1) => {
          for (let index = 0; index < count; index += 1) {
            exports.push(node);
          }
        };

        const getDeclarationExportCount = (declaration) => {
          if (!declaration) {
            return 0;
          }

          if (declaration.type === 'VariableDeclaration') {
            return declaration.declarations.length;
          }

          return 1;
        };

        return {
          ExportAllDeclaration(node) {
            trackExports(node);
          },
          ExportDefaultDeclaration(node) {
            trackExports(node);
          },
          ExportNamedDeclaration(node) {
            const specifierCount = node.specifiers.length;

            if (specifierCount > 0) {
              trackExports(node, specifierCount);
              return;
            }

            trackExports(node, getDeclarationExportCount(node.declaration));
          },
          'Program:exit'() {
            if (exports.length <= 1) {
              return;
            }

            context.report({
              node: exports[1],
              messageId: 'multipleExports',
              data: {
                count: exports.length,
              },
            });
          },
        };
      },
    },
  },
};

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  {
    ignores: ['dist/**', 'coverage/**', 'node_modules/**', '.yarn/**'],
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
    plugins: {
      crm: localRules,
    },
    rules: {
      'crm/single-export-per-file': 'error',
      'max-lines': ['warn', { max: 500 }],
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
);
