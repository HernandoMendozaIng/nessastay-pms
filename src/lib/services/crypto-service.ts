// ============================================================
// NessaStay PMS — Crypto Utils
// ============================================================
// Funciones auxiliares de seguridad (los hashes viven en auth.service.ts)


/**
 * Genera el username automático basado en la fórmula del sistema.
 * Formato: primer_nombre.primer_apellido + últimos 4 dígitos del documento.
 */
export function generateUsername(firstName: string, lastName: string, docNumber: string): string {
  const cleanFirst = firstName
    .trim()
    .split(/\s+/)[0]
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const cleanLast = lastName
    .trim()
    .split(/\s+/)[0]
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const lastFour = docNumber.replace(/\D/g, "").slice(-4).padStart(4, "0");

  const username = `${cleanFirst}.${cleanLast}${lastFour}`;
  console.log(`👤 CRYPTO — Username generado: "${username}" (de ${firstName} ${lastName}, doc: ${docNumber})`);
  return username;
}

/**
 * Valida la fuerza de una contraseña.
 * Requisitos: mín 8 chars, 1 mayúscula, 1 número, 1 carácter especial.
 */
export function validatePasswordStrength(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (password.length < 8) errors.push("Mínimo 8 caracteres");
  if (!/[A-Z]/.test(password)) errors.push("Al menos 1 letra mayúscula");
  if (!/[0-9]/.test(password)) errors.push("Al menos 1 número");
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) errors.push("Al menos 1 carácter especial");

  if (errors.length > 0) {
    console.log(`⚠️ CRYPTO — Contraseña débil: ${errors.join(", ")}`);
  } else {
    console.log("✅ CRYPTO — Contraseña cumple todos los requisitos de fuerza");
  }

  return { valid: errors.length === 0, errors };
}

