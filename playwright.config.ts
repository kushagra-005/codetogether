import { defineConfig } from "@playwright/test";
const baseURL =
  process.env.CT_TEST_DEV === "1"
    ? "http://localhost:5173"
    : "http://127.0.0.1:4383";
export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  retries: 0,
  timeout: 65000,
  use: {
    baseURL,
    viewport: { width: 1440, height: 960 },
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node scripts/browser-server.mjs",
    url: baseURL + "/api/v1/health",
    reuseExistingServer: false,
    timeout: 30000,
  },
});
