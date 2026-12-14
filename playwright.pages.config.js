import process from 'node:process';
import { defineConfig } from '@playwright/test';

const lab = process.env.HANYU_LAB === '1';
const baseURL = lab ? 'http://127.0.0.1:49173/aprende-chino/' : 'http://127.0.0.1:4319/aprende-chino/';
export default defineConfig({
  testDir: './e2e',
  testMatch: 'pages.offline.js',
  workers: 1,
  timeout: 60000,
  expect: { timeout: 15000 },
  use: {
    baseURL, locale: 'es-ES', viewport: { width: 360, height: 800 },
    isMobile: true, hasTouch: true,
  },
  webServer: {
    command: lab ? 'node scripts/lab-server.mjs' : 'npm run preview -- --base=/aprende-chino/ --host 127.0.0.1 --port 4319 --strictPort',
    url: baseURL,
  },
});
