import { describe, it, expect } from "vitest";
import { ROLE_PERMISSIONS, UserRole } from "../auth";

// Estos tests protegen la matriz de RBAC de cambios accidentales. Hoy es el único
// lugar donde se decide qué rol ve qué módulo (ver AUD-005 en documentacion/audit —
// ProtectedRoute confía en esta tabla y hoy corre solo en el cliente, así que
// esta matriz es, en la práctica, todo el control de acceso que existe).

const ALL_ROLES: UserRole[] = [
  "super_admin",
  "tenant_admin",
  "sub_admin",
  "receptionist",
  "housekeeper",
  "waiter",
  "chef",
];

function modulesFor(role: UserRole): string[] {
  return ROLE_PERMISSIONS[role].map((p) => p.module);
}

function actionsFor(role: UserRole, module: string): string[] | undefined {
  return ROLE_PERMISSIONS[role].find((p) => p.module === module)?.actions;
}

describe("RBAC matrix — completitud", () => {
  it("every declared role has an entry in ROLE_PERMISSIONS", () => {
    for (const role of ALL_ROLES) {
      expect(ROLE_PERMISSIONS[role]).toBeDefined();
      expect(ROLE_PERMISSIONS[role].length).toBeGreaterThan(0);
    }
  });

  it("every role can reach change_password (nadie debe quedar sin poder cambiar su propia clave)", () => {
    for (const role of ALL_ROLES) {
      expect(modulesFor(role)).toContain("change_password");
    }
  });
});

describe("RBAC matrix — privilegio mínimo por rol operativo", () => {
  it("housekeeper solo ve dashboard, housekeeping, tickets, logbook y change_password", () => {
    expect(modulesFor("housekeeper").sort()).toEqual(
      ["change_password", "dashboard", "housekeeping", "logbook", "tickets"].sort()
    );
  });

  it("housekeeper no tiene acceso a cashier ni a reservations", () => {
    expect(modulesFor("housekeeper")).not.toContain("cashier");
    expect(modulesFor("housekeeper")).not.toContain("reservations");
  });

  it("chef tiene acceso de solo lectura al módulo restaurant", () => {
    expect(actionsFor("chef", "restaurant")).toEqual(["read"]);
  });

  it("waiter sí puede crear/actualizar en restaurant (a diferencia de chef)", () => {
    expect(actionsFor("waiter", "restaurant")).toEqual(
      expect.arrayContaining(["read", "create", "update"])
    );
  });

  it("receptionist no tiene permiso de delete en reservations", () => {
    expect(actionsFor("receptionist", "reservations")).not.toContain("delete");
  });
});

describe("RBAC matrix — sub_admin tiene menos privilegios que tenant_admin", () => {
  it("sub_admin no tiene acceso a admin_properties (solo tenant_admin lo tiene)", () => {
    expect(modulesFor("sub_admin")).not.toContain("admin_properties");
    expect(modulesFor("tenant_admin")).toContain("admin_properties");
  });

  it("sub_admin no tiene permiso de delete en admin_users, admin_rooms ni admin_rates", () => {
    expect(actionsFor("sub_admin", "admin_users")).not.toContain("delete");
    expect(actionsFor("sub_admin", "admin_rooms")).not.toContain("delete");
    expect(actionsFor("sub_admin", "admin_rates")).not.toContain("delete");
  });

  it("tenant_admin sí tiene permiso de delete en esos mismos módulos", () => {
    expect(actionsFor("tenant_admin", "admin_users")).toContain("delete");
    expect(actionsFor("tenant_admin", "admin_rooms")).toContain("delete");
    expect(actionsFor("tenant_admin", "admin_rates")).toContain("delete");
  });
});

describe("RBAC matrix — super_admin no se mezcla con módulos operativos del hotel", () => {
  it("super_admin no tiene acceso directo a housekeeping, cashier, restaurant ni checkin", () => {
    const modules = modulesFor("super_admin");
    expect(modules).not.toContain("housekeeping");
    expect(modules).not.toContain("cashier");
    expect(modules).not.toContain("restaurant");
    expect(modules).not.toContain("checkin");
  });

  it("super_admin solo tiene módulos sa_* además de change_password", () => {
    const modules = modulesFor("super_admin");
    for (const m of modules) {
      expect(m === "change_password" || m.startsWith("sa_")).toBe(true);
    }
  });
});
