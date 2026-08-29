// AUD-015: reemplaza el re-export de "lovable-agent-playwright-config"
// (paquete inexistente en este proyecto, ver playwright.config.ts) por el
// fixture base real de Playwright. Extender aquí si algún test necesita
// un fixture custom (ej. login ya autenticado).
export { test, expect } from "@playwright/test";
