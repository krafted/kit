import ts from 'typescript-eslint'
import vue from 'vue-eslint-parser'
const rules = {
  'max-lines': ['error', 500],
  'max-lines-per-function': ['error', 50],
  complexity: ['error', 3],
  '@typescript-eslint/no-unused-vars': 'error',
  '@typescript-eslint/no-explicit-any': 'error',
}
export default [
  {
    ignores: [
      '.tools/**',
      '**/dist/**',
      '**/.tanstack/**',
      '.agents/skills/**',
      '.claude/skills/**',
      '**/*.gen.ts',
      '**/.vercel/**',
    ],
  },
  {
    files: ['**/*.{js,ts,tsx,vue}'],
    languageOptions: { parser: ts.parser },
    plugins: { '@typescript-eslint': ts.plugin },
    rules,
  },
  { files: ['**/*.vue'], languageOptions: { parser: vue, parserOptions: { parser: ts.parser } } },
]
