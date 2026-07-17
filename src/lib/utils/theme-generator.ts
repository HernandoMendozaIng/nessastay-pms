// ============================================================
// NessaStay PMS — Dynamic Theme Generator
// ============================================================

/**
 * Converts a HEX color to an HSL array [h, s, l]
 */
export function hexToHSL(hex: string): [number, number, number] {
  // Remove # if present
  hex = hex.replace(/^#/, "");
  
  if (hex.length === 3) {
    hex = hex.split("").map(c => c + c).join("");
  }
  
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

/**
 * Gets a contrasting foreground color (white or black) based on YIQ perceived lightness
 */
export function getContrastForeground(hex: string): [number, number, number] {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) hex = hex.split("").map(c => c + c).join("");
  
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  
  // YIQ formula
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return yiq >= 128 ? [0, 0, 10] : [0, 0, 100];
}

/**
 * Generates Shadcn CSS variables from a single primary hex color
 */
export function generateThemeVariables(primaryHex: string, isDark: boolean): Record<string, string> {
  const primaryHsl = hexToHSL(primaryHex);
  const fgHsl = getContrastForeground(primaryHex);
  
  // Format as standard CSS HSL space-separated values
  const format = (hsl: [number, number, number]) => `${hsl[0]} ${hsl[1]}% ${hsl[2]}%`;
  
  const formattedPrimary = format(primaryHsl);
  const formattedFg = format(fgHsl);

  const vars: Record<string, string> = {
    "--primary": formattedPrimary,
    "--primary-foreground": formattedFg,
    "--ring": formattedPrimary,
    
    // Sidebar overrides
    "--sidebar-primary": formattedPrimary,
    "--sidebar-primary-foreground": formattedFg,
    "--sidebar-ring": formattedPrimary,

    // Accents
    "--primary-glow": `0 0 20px hsl(${formattedPrimary} / ${isDark ? "0.2" : "0.15"})`,
  };

  return vars;
}

/**
 * Applies the generated CSS variables to the document root
 */
export function applyThemeVariables(vars: Record<string, string>) {
  const root = document.documentElement;
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

/**
 * Resets all dynamically injected theme variables
 */
export function resetThemeVariables() {
  const root = document.documentElement;
  const keys = [
    "--primary", "--primary-foreground", "--ring",
    "--sidebar-primary", "--sidebar-primary-foreground", "--sidebar-ring",
    "--primary-glow"
  ];
  keys.forEach(key => root.style.removeProperty(key));
}
