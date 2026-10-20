import { defineConfig } from "@playwright/test";

// deux bases d url car admin-web et public-web tournent sur des ports
// differents en developpement local, voir docker-compose.yml
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: 0,
  timeout: 60000,
  expect: {
    timeout: 20000,
  },
  reporter: "list",
  use: {
    trace: "retain-on-failure",
  },
});
