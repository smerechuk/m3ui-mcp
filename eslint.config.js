// Minimal lint: recommended JS and TypeScript rules (no type-aware rules, so it stays fast). `any` is allowed in the
// generator scripts, which read untyped JSON from upstream packages; the server and tests keep it out.
import js from '@eslint/js'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist/', 'coverage/', '.cache/', 'node_modules/', 'data/', 'tests/fixtures/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    rules: {
      // Generator tests read untyped script output: `// @ts-nocheck: <why>` is allowed with a reason
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-nocheck': 'allow-with-description' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' }],
    },
  },
  { files: ['scripts/**/*.ts'], rules: { '@typescript-eslint/no-explicit-any': 'off' } },
)
