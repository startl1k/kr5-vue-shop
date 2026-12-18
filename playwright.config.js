import { defineConfig } from "@playwright/test";
const port = process.env.E2E_PORT || '4173';
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  use: {
    baseURL: `http://127.0.0.1:${port}/kr5-vue-shop/`,
    browserName: "chromium",
    trace: "retain-on-failure",
  },
  webServer: {
    command:
      `node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}/kr5-vue-shop/`,
    reuseExistingServer: !process.env.CI,
  },
});
