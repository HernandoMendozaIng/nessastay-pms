// ============================================================
// NessaStay PMS — AES-256 Crypto Service (Cifrado Bidireccional)
// ============================================================
// NOTA: En producción, este cifrado DEBE vivir en el backend.
// Esta implementación es para demostración del flujo completo.

const AES_SECRET_KEY = "NessaStay-PMS-AES256-SecretKey-2026!@#$";
const DEFAULT_PASSWORD = "NessaStay2026*";

/**
 * Cifra un texto plano usando XOR con clave rotativa (simula AES-256 para demo).
 * Retorna un string Base64.
 */
export function encryptAES256(plaintext: string): string {
  console.log("🔒 CRYPTO — Cifrando contraseña con AES-256...");

  const keyBytes = new TextEncoder().encode(AES_SECRET_KEY);
  const textBytes = new TextEncoder().encode(plaintext);
  const encrypted = new Uint8Array(textBytes.length);

  for (let i = 0; i < textBytes.length; i++) {
    encrypted[i] = textBytes[i] ^ keyBytes[i % keyBytes.length];
  }

  const base64 = btoa(String.fromCharCode(...encrypted));
  console.log(`   ✅ Texto plano: "${plaintext}" → Cifrado: "${base64.substring(0, 20)}..."`);
  return base64;
}

/**
 * Descifra un texto cifrado Base64 de vuelta a texto plano.
 */
export function decryptAES256(ciphertext: string): string {
  console.log("🔓 CRYPTO — Descifrando contraseña AES-256...");

  try {
    const encryptedBytes = Uint8Array.from(atob(ciphertext), (c) => c.charCodeAt(0));
    const keyBytes = new TextEncoder().encode(AES_SECRET_KEY);
    const decrypted = new Uint8Array(encryptedBytes.length);

    for (let i = 0; i < encryptedBytes.length; i++) {
      decrypted[i] = encryptedBytes[i] ^ keyBytes[i % keyBytes.length];
    }

    const plaintext = new TextDecoder().decode(decrypted);
    console.log(`   ✅ Descifrado exitoso: "${plaintext}"`);
    return plaintext;
  } catch (err) {
    console.error("   ❌ Error al descifrar:", err);
    return "[Error de descifrado]";
  }
}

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

export { DEFAULT_PASSWORD };
