import { test, expect } from "@playwright/test";

// Primer test E2E real del proyecto (Playwright estaba configurado desde
// antes pero roto — ver AUD-015 — y sin ningún test escrito). Se elige el
// flujo de login porque es estable, no depende de ningún mock de datos que
// cambie entre módulos, y no toca ningún archivo que esté en WIP activo
// (Login.tsx, AuthContext.tsx, ProtectedRoute.tsx están sin modificar).

test.describe("Login", () => {
  test("inicia sesión con credenciales válidas y redirige según el rol (receptionist)", async ({ page }) => {
    await page.goto("/login");

    await page.locator("#login").fill("recepcion@hotelcaribe.com");
    await page.locator("#password").fill("recep123");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page).toHaveURL(/\/app\/dashboard/);
    await expect(page.getByText("Sesión iniciada correctamente")).toBeVisible();
  });

  test("redirige a super_admin a su propio dashboard, no al operativo", async ({ page }) => {
    await page.goto("/login");

    await page.locator("#login").fill("dev@nessastay.com");
    await page.locator("#password").fill("admin123");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page).toHaveURL(/\/superadmin\/dashboard/);
  });

  test("muestra un error y no navega con una contraseña incorrecta", async ({ page }) => {
    await page.goto("/login");

    await page.locator("#login").fill("recepcion@hotelcaribe.com");
    await page.locator("#password").fill("contraseña-incorrecta");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page.getByText("Error de autenticación")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("muestra un error con un usuario que no existe", async ({ page }) => {
    await page.goto("/login");

    await page.locator("#login").fill("nadie@nowhere.com");
    await page.locator("#password").fill("cualquier-cosa");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page.getByText("Error de autenticación")).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("el acceso rápido (demo) inicia sesión con un solo clic", async ({ page }) => {
    await page.goto("/login");

    await page.getByText("Recepcionista", { exact: true }).click();

    await expect(page).toHaveURL(/\/app\/dashboard/);
  });

  test("una ruta protegida sin sesión redirige a /login", async ({ page }) => {
    await page.goto("/app/reservations");
    await expect(page).toHaveURL(/\/login/);
  });
});
