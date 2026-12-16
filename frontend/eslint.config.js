import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // 컴포넌트가 나중 주에 쓸 props를 미리 받을 수 있게, 함수의 매개변수는 쓰지 않아도 됩니다. 쓰지 않는 변수는 그대로 잡습니다.
      'no-unused-vars': ['error', { args: 'none' }],
    },
  },
])
