import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/unit-test/**/*.test.{ts,tsx}'],
    // Browser-style tests run at /v2/, so the services talk to the (mocked) live API.
    // Tests without a browser environment see `/` and get the demo seed data.
    environmentOptions: {
      jsdom: { url: 'http://localhost:3000/v2/' },
    },
  },
  define: {
    DEFAULT_API_BASE_URL: JSON.stringify(
      'https://autoshopapiservice.onrender.com',
    ),
  },
})
