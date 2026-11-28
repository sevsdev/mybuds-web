import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    // Same origin in development as in production: the browser calls /api/*
    // on the dev server, which forwards it to the local Nest API (the edge
    // Worker plays this role in production).
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  test: {
    // Two test suites, one `npm test`. Each project inherits the config above
    // (extends: true) and adds how its tests run.
    projects: [
      {
        extends: true,
        test: {
          // Component/page tests: fast, in Node with a fake DOM (jsdom).
          name: 'unit',
          environment: 'jsdom',
          setupFiles: ['./src/test/setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      {
        extends: true,
        test: {
          // The edge Worker in the real Workers runtime, in front of a fake API.
          name: 'worker',
          environment: 'node',
          include: ['worker/**/*.test.ts'],
          globalSetup: ['./worker/test/buildApp.ts'],
        },
      },
      {
        extends: true,
        // Turns every story into a test: render it, run its play function,
        // run the a11y checks (stories are found via .storybook/main.ts).
        plugins: [
          storybookTest({
            configDir: path.join(import.meta.dirname, '.storybook'),
          }),
        ],
        test: {
          name: 'storybook',
          // A real browser, because stories run as they do in Storybook.
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
