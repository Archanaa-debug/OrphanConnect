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
      globals: {
        ...globals.browser,
        apiRequest: 'readonly',
        loginUser: 'readonly',
        saveAuthData: 'readonly',
        registerUser: 'readonly',
        getCurrentUser: 'readonly',
        updateCurrentUserLocation: 'readonly',
        getToken: 'readonly',
        logoutUser: 'readonly',
        formatDate: 'readonly',
        showEmergencyMessage: 'readonly',
        Chart: 'readonly',
        L: 'readonly',
      },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-unused-vars': [
        'error',
        {
          varsIgnorePattern:
            '^(cancelEmergencyRequest|acceptEmergencyResponse|rejectEmergencyResponse|closeEmergencyResponseModal)$',
        },
      ],
    },
  },
])
