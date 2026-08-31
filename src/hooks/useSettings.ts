// ============================================================
// NessaStay PMS — useSettings Hook (Extendido - Fase 2 ITEM-3)
// FASE 2 ITEM-3: Persistencia real en Settings (localStorage completo)
//
// Cambios:
//   - Añadidas preferencias hoteleras: moneda, idioma, zona horaria,
//     horarios de check-in/out, formato de fecha y cifrado de recibos.
//   - Mantenida retrocompatibilidad con schema anterior (spread de defaults).
//   - Sincronización cross-tab mediante `storage` event listener.
// ============================================================
import { useState, useEffect } from "react";

export interface HotelSettingsState {
  // General UI
  defaultTab: string;
  animationsEnabled: boolean;
  compactMode: boolean;

  // Configuración Hotelera — FASE 2 ITEM-3
  currency: "COP" | "USD" | "EUR" | "MXN" | "PEN" | "CLP" | "ARS";
  currencySymbol: string;
  timezone: string;
  dateFormat: "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";
  language: "es" | "en" | "pt";
  checkInTime: string;    // e.g. "14:00"
  checkOutTime: string;   // e.g. "12:00"

  // Notificaciones
  notifyOnNewReservation: boolean;
  notifyOnCheckIn: boolean;
  notifyOnPayment: boolean;
  notifyOnLowInventory: boolean;

  // Facturación
  taxPercent: number;       // e.g. 19 → 19%
  enableAutoReceipt: boolean;
  receiptFooterText: string;

  // Operaciones
  kitchenAutoRefreshSec: number;  // KDS auto-refresh interval
  requireCheckoutConfirm: boolean;
}

// ─── Defaults ─────────────────────────────────────────────────────────────────
const DEFAULT_SETTINGS: HotelSettingsState = {
  defaultTab: "properties",
  animationsEnabled: true,
  compactMode: false,

  currency: "COP",
  currencySymbol: "$",
  timezone: "America/Bogota",
  dateFormat: "DD/MM/YYYY",
  language: "es",
  checkInTime: "14:00",
  checkOutTime: "12:00",

  notifyOnNewReservation: true,
  notifyOnCheckIn: true,
  notifyOnPayment: true,
  notifyOnLowInventory: false,

  taxPercent: 19,
  enableAutoReceipt: true,
  receiptFooterText: "Gracias por preferirnos. ¡Lo esperamos pronto!",

  kitchenAutoRefreshSec: 30,
  requireCheckoutConfirm: true,
};

// ─── Type alias for backwards compatibility ───────────────────────────────────
export type SettingsState = HotelSettingsState;

// ─── Currency quick map ───────────────────────────────────────────────────────
export const CURRENCY_OPTIONS: { value: HotelSettingsState["currency"]; label: string; symbol: string }[] = [
  { value: "COP", label: "Peso Colombiano (COP)", symbol: "$" },
  { value: "USD", label: "Dólar Estadounidense (USD)", symbol: "US$" },
  { value: "EUR", label: "Euro (EUR)", symbol: "€" },
  { value: "MXN", label: "Peso Mexicano (MXN)", symbol: "$" },
  { value: "PEN", label: "Sol Peruano (PEN)", symbol: "S/" },
  { value: "CLP", label: "Peso Chileno (CLP)", symbol: "$" },
  { value: "ARS", label: "Peso Argentino (ARS)", symbol: "$" },
];

export const TIMEZONE_OPTIONS = [
  "America/Bogota",
  "America/Mexico_City",
  "America/Lima",
  "America/Santiago",
  "America/Buenos_Aires",
  "America/New_York",
  "Europe/Madrid",
  "UTC",
];

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useSettings(key = "nessastay_settings") {
  const [settings, setSettings] = useState<HotelSettingsState>(() => {
    try {
      const item = window.localStorage.getItem(key);
      // Deep merge with defaults to support schema evolution
      return item ? { ...DEFAULT_SETTINGS, ...JSON.parse(item) } : DEFAULT_SETTINGS;
    } catch (error) {
      console.warn("[useSettings] Error reading localStorage:", error);
      return DEFAULT_SETTINGS;
    }
  });

  const updateSettings = (newSettings: Partial<HotelSettingsState>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        window.localStorage.setItem(key, JSON.stringify(updated));
      } catch (error) {
        console.warn("[useSettings] Error saving to localStorage:", error);
      }
      return updated;
    });
  };

  const resetSettings = () => {
    try {
      window.localStorage.removeItem(key);
    } catch { /* ignore */ }
    setSettings(DEFAULT_SETTINGS);
  };

  // Cross-tab sync: if settings change in another tab, update locally
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(e.newValue) });
        } catch (error) {
          console.warn("[useSettings] Error parsing cross-tab storage change:", error);
        }
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key]);

  return { settings, updateSettings, resetSettings };
}
