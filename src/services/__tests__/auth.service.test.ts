import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
  loginUser,
  changeUserPassword,
  resetUserPassword,
  getUserContext,
  REAL_MOCK_HASHES,
  DEFAULT_PASSWORD_PLAIN,
} from "../auth.service";
import { MOCK_USERS } from "../users.service";

describe("auth.service — hashing", () => {
  it("hashPassword produces the known SHA-256 hex digest for a fixed input", async () => {
    const hash = await hashPassword("admin123");
    expect(hash).toBe(REAL_MOCK_HASHES.admin123);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("verifyPassword accepts the correct password against a stored hash", async () => {
    const ok = await verifyPassword("recep123", REAL_MOCK_HASHES.recep123);
    expect(ok).toBe(true);
  });

  it("verifyPassword rejects an incorrect password", async () => {
    const ok = await verifyPassword("wrong-password", REAL_MOCK_HASHES.recep123);
    expect(ok).toBe(false);
  });
});

describe("auth.service — loginUser", () => {
  it("logs in successfully with email + correct password and increments loginCount", async () => {
    const user = MOCK_USERS.find((u) => u.id === "u2")!;
    const countBefore = user.loginCount;

    const result = await loginUser("recepcion@hotelcaribe.com", "recep123");

    expect(result.success).toBe(true);
    expect(result.user?.id).toBe("u2");
    expect(user.loginCount).toBe(countBefore + 1);
  });

  it("logs in successfully with username instead of email", async () => {
    const user = MOCK_USERS.find((u) => u.id === "u5")!; // chef@hotelcaribe.com
    const result = await loginUser(user.username, "chef123");

    expect(result.success).toBe(true);
    expect(result.user?.id).toBe("u5");
  });

  it("rejects an unknown login id", async () => {
    const result = await loginUser("nadie@nowhere.com", "whatever");
    expect(result.success).toBe(false);
    expect(result.error).toBe("Usuario no encontrado");
  });

  it("rejects a wrong password for an existing user", async () => {
    const result = await loginUser("mesero@hotelcaribe.com", "not-the-password");
    expect(result.success).toBe(false);
    expect(result.error).toBe("Contraseña incorrecta");
  });

  it("rejects login for a deactivated account", async () => {
    // u10 (Valentina Ruiz, sub_admin) is used exclusively for this test — flipped
    // back to active immediately after the assertion so no other test observes it.
    const user = MOCK_USERS.find((u) => u.id === "u10")!;
    user.active = false;
    try {
      const result = await loginUser("spa@islabonita.com", "sub123");
      expect(result.success).toBe(false);
      expect(result.error).toBe("Cuenta desactivada");
    } finally {
      user.active = true;
    }
  });

  it("flags requiresPasswordChange when the user must change their password", async () => {
    // u9 (admin@islabonita.com) reserved for this scenario only.
    const user = MOCK_USERS.find((u) => u.id === "u9")!;
    user.mustChangePassword = true;
    try {
      const result = await loginUser("admin@islabonita.com", "admin123");
      expect(result.success).toBe(true);
      expect(result.requiresPasswordChange).toBe(true);
    } finally {
      user.mustChangePassword = false;
    }
  });
});

describe("auth.service — changeUserPassword", () => {
  // u8 (recepcion@posadamontana.com) is reserved for this describe block only,
  // so mutations here don't leak into other tests in this file.
  const USER_ID = "u8";

  it("rejects when the current password is wrong", async () => {
    const result = await changeUserPassword(USER_ID, "wrong-old-password", "NuevaClave1!");
    expect(result.success).toBe(false);
    expect(result.error).toBe("La contraseña actual es incorrecta");
  });

  it("rejects when the new password is identical to the old one", async () => {
    const result = await changeUserPassword(USER_ID, "recep123", "recep123");
    expect(result.success).toBe(false);
    expect(result.error).toBe("La nueva contraseña debe ser diferente");
  });

  it("rejects an unknown user id", async () => {
    const result = await changeUserPassword("does-not-exist", "recep123", "NuevaClave1!");
    expect(result.success).toBe(false);
    expect(result.error).toBe("Usuario no encontrado");
  });

  it("changes the password and the user can log in with the new one afterwards", async () => {
    const result = await changeUserPassword(USER_ID, "recep123", "NuevaClave1!");
    expect(result.success).toBe(true);

    const user = MOCK_USERS.find((u) => u.id === USER_ID)!;
    expect(user.mustChangePassword).toBe(false);

    const loginWithOld = await loginUser("recepcion@posadamontana.com", "recep123");
    expect(loginWithOld.success).toBe(false);

    const loginWithNew = await loginUser("recepcion@posadamontana.com", "NuevaClave1!");
    expect(loginWithNew.success).toBe(true);
  });
});

describe("auth.service — resetUserPassword", () => {
  it("returns false for an unknown user id", async () => {
    const ok = await resetUserPassword("does-not-exist");
    expect(ok).toBe(false);
  });

  it("resets the password to the default and forces a password change on next login", async () => {
    // u6 (subadmin@hotelcaribe.com) reserved for this test only.
    const ok = await resetUserPassword("u6");
    expect(ok).toBe(true);

    const user = MOCK_USERS.find((u) => u.id === "u6")!;
    expect(user.mustChangePassword).toBe(true);

    const login = await loginUser("subadmin@hotelcaribe.com", DEFAULT_PASSWORD_PLAIN);
    expect(login.success).toBe(true);
    expect(login.requiresPasswordChange).toBe(true);
  });
});

describe("auth.service — getUserContext", () => {
  it("builds a synthetic SaaS tenant/property for super_admin", () => {
    const superAdmin = MOCK_USERS.find((u) => u.role === "super_admin")!;
    const { tenant, property } = getUserContext(superAdmin);

    expect(tenant?.id).toBe("saas");
    expect(property?.id).toBe("saas");
  });

  it("resolves the real tenant/property for a regular user", () => {
    const regularUser = MOCK_USERS.find((u) => u.id === "u1")!; // tenant t1 / property p1
    const { tenant, property } = getUserContext(regularUser);

    expect(tenant?.id).toBe("t1");
    expect(property?.id).toBe("p1");
  });
});
