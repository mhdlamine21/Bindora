import { defineConfig } from "@playwright/test";

// deux bases d url car admin-web et public-web tournent sur des ports
// differents en developpement local, voir docker-compose.yml
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: 0,
  timeout: 120000,
  expect: {
    timeout: 30000,
  },
  reporter: "list",
  use: {
    trace: "retain-on-failure",
    channel: process.env.CI ? undefined : "msedge",
    launchOptions: {
      args: ["--host-resolver-rules=MAP *.bindora.test 127.0.0.1, MAP bindora.test 127.0.0.1"],
    },
  },
});
