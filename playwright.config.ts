import { defineConfig, devices } from "@playwright/test";

// AUD-015: la config original importaba "lovable-agent-playwright-config",
// un paquete que no está en package.json ni instalado — Playwright no podía
// ni siquiera listar tests. Es un resto de cuando el proyecto se armó en
// Lovable.dev; esto usa @playwright/test directo, que sí es una dependencia
// real del proyecto.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "html",
  use: {
    baseURL: "http://localhost:8080",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:8080",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
});
