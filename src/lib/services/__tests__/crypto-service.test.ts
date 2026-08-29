import { describe, it, expect } from "vitest";
import { generateUsername, validatePasswordStrength } from "../crypto-service";

describe("generateUsername", () => {
  it("combina primer nombre, primer apellido y últimos 4 dígitos del documento", () => {
    expect(generateUsername("Juan", "Pérez", "1234567890")).toBe("juan.perez7890");
  });

  it("quita tildes y normaliza a minúsculas", () => {
    expect(generateUsername("María José", "Núñez Gómez", "555")).toBe("maria.nunez0555");
  });

  it("usa solo el primer token cuando el nombre o apellido tiene varias palabras", () => {
    const username = generateUsername("Ana Lucía", "Torres Ramírez", "112233");
    expect(username.startsWith("ana.torres")).toBe(true);
  });

  it("rellena con ceros a la izquierda cuando el documento tiene menos de 4 dígitos", () => {
    expect(generateUsername("Pedro", "Gómez", "7")).toBe("pedro.gomez0007");
  });

  it("ignora caracteres no numéricos del documento al tomar los últimos 4 dígitos", () => {
    expect(generateUsername("Rosa", "Díaz", "CC-12.345.678")).toBe("rosa.diaz5678");
  });
});

describe("validatePasswordStrength", () => {
  it("acepta una contraseña que cumple longitud, mayúscula, número y carácter especial", () => {
    const result = validatePasswordStrength("Abcdef1!");
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("rechaza una contraseña de menos de 8 caracteres", () => {
    const result = validatePasswordStrength("Ab1!");
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Mínimo 8 caracteres");
  });

  it("rechaza una contraseña sin mayúsculas", () => {
    const result = validatePasswordStrength("abcdefg1!");
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Al menos 1 letra mayúscula");
  });

  it("rechaza una contraseña sin números", () => {
    const result = validatePasswordStrength("Abcdefgh!");
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Al menos 1 número");
  });

  it("rechaza una contraseña sin carácter especial", () => {
    const result = validatePasswordStrength("Abcdefg1");
    expect(result.valid).toBe(false);
    expect(result.errors).toContain("Al menos 1 carácter especial");
  });

  it("acumula todos los errores aplicables a la vez", () => {
    const result = validatePasswordStrength("abc");
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(
      expect.arrayContaining([
        "Mínimo 8 caracteres",
        "Al menos 1 letra mayúscula",
        "Al menos 1 número",
        "Al menos 1 carácter especial",
      ])
    );
  });
});
