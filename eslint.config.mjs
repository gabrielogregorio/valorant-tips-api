import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import sonarjs from 'eslint-plugin-sonarjs';
import pluginPromise from 'eslint-plugin-promise';
import { importX } from 'eslint-plugin-import-x';
import prettierRecommended from 'eslint-plugin-prettier/recommended';

const namingConvention = [
  'error',
  { selector: 'default', format: ['camelCase', 'UPPER_CASE'] },
  { selector: 'default', modifiers: ['unused'], format: ['camelCase'], leadingUnderscore: 'allow' },
  { selector: 'parameter', format: ['camelCase'], leadingUnderscore: 'allow' },
  { selector: 'typeLike', format: ['PascalCase'] },
  { selector: 'memberLike', modifiers: ['private'], format: ['camelCase'], leadingUnderscore: 'require' },
  { selector: 'variable', format: ['camelCase', 'UPPER_CASE'] },
  { selector: 'objectLiteralProperty', modifiers: ['requiresQuotes'], format: null },
  { selector: 'interface', format: ['PascalCase'], custom: { regex: '^[A-Za-z]{1,}Interface$', match: true } },
  { selector: 'enum', format: ['PascalCase'], custom: { regex: '^[A-Za-z]{1,}Enum$', match: true } },
];

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**', 'database/**', 'public/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  sonarjs.configs.recommended,
  pluginPromise.configs['flat/recommended'],
  importX.flatConfigs.recommended,
  importX.flatConfigs.typescript,
  {
    files: ['**/*.ts'],
    languageOptions: {
      globals: { ...globals.node },
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    settings: {
      'import-x/resolver': { typescript: { project: './tsconfig.json' } },
    },
    rules: {
      curly: ['error', 'all'],
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'no-else-return': ['error', { allowElseIf: false }],
      'no-lonely-if': 'error',
      'no-unneeded-ternary': 'error',
      'no-useless-return': 'error',
      'no-useless-rename': 'error',
      'no-param-reassign': 'error',
      'no-implicit-coercion': ['error', { boolean: false }],
      'object-shorthand': ['error', 'always'],
      'prefer-template': 'error',
      'array-callback-return': 'error',
      'no-throw-literal': 'error',
      'no-promise-executor-return': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      'no-restricted-syntax': [
        'error',
        { selector: 'Literal[value=/\\u2014/]', message: 'Nada de travessão (\\u2014): use hífen (-).' },
        {
          selector: "MemberExpression[object.name='process'][property.name='env']",
          message: 'Leia variáveis de ambiente só por src/infrastructure/api/config/envs.ts.',
        },
      ],
      'no-alert': 'error',
      'max-depth': ['error', 3],
      'max-params': ['error', { max: 4 }],
      'max-lines': ['error', { max: 400, skipBlankLines: true, skipComments: true }],
      'id-length': ['error', { min: 3, properties: 'never', exceptions: ['id', 'ip', 'r', 'p', 'N', '_'] }],
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/no-floating-promises': ['error', { ignoreIIFE: true, ignoreVoid: true }],
      '@typescript-eslint/no-dynamic-delete': 'off',
      '@typescript-eslint/naming-convention': namingConvention,
      'import-x/no-extraneous-dependencies': 'error',
      'import-x/no-cycle': 'error',
      'import-x/no-duplicates': ['error', { 'prefer-inline': true }],
      'sonarjs/todo-tag': 'off',
      'sonarjs/no-hardcoded-passwords': 'off',
      'sonarjs/no-hardcoded-secrets': 'off',
    },
  },
  {
    // Único dono do console: o resto do código loga pelo Log.
    files: ['src/infrastructure/api/logs/index.ts'],
    rules: { 'no-console': 'off' },
  },
  {
    files: ['src/infrastructure/api/config/envs.ts', 'src/infrastructure/api/wrappers/envs.ts', 'vitest.*.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    files: ['**/*.{spec,test}.ts', 'src/test/**', 'vitest.*.ts'],
    languageOptions: { globals: { ...globals.vitest } },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/naming-convention': 'off',
      'max-lines': 'off',
      'sonarjs/no-identical-functions': 'off',
      'import-x/no-extraneous-dependencies': ['error', { devDependencies: true }],
    },
  },
  {
    files: ['eslint.config.mjs', 'commitlint.config.js', '.prettierrc.js'],
    ...tseslint.configs.disableTypeChecked,
    languageOptions: { globals: { ...globals.node } },
    rules: {
      'import-x/no-unresolved': 'off',
      'import-x/no-named-as-default-member': 'off',
      '@typescript-eslint/naming-convention': 'off',
    },
  },
  prettierRecommended,
);
