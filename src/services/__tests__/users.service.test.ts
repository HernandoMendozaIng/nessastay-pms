import { describe, it, expect } from "vitest";
import { createUser } from "../users.service";

describe("users.service — regresión AUD-013 (colisión de ids con Date.now())", () => {
  it("createUser: dos creaciones en el mismo tick no colisionan en el id", async () => {
    const input = (suffix: string) => ({
      tenantId: "t1",
      propertyId: "p1",
      email: `regresion-${suffix}@test.com`,
      docNumber: `9999999${suffix}`,
      firstName: "Regresión",
      lastName: suffix,
      role: "receptionist" as const,
      avatarSkin: "f1",
      primaryColor: "215 90% 56%",
      active: true,
      createdAt: new Date(),
      password: "Test1234!",
    });

    const [a, b] = await Promise.all([
      createUser(input("A")),
      createUser(input("B")),
    ]);
    expect(a.id).not.toBe(b.id);
    expect(a.id).toMatch(/^u[0-9a-f-]{36}$/);
  });
});
