import { useState, useEffect } from "react";

export interface SettingsState {
  defaultTab: string;
  animationsEnabled: boolean;
  compactMode: boolean;
  // Can add more user preferences here
}

const DEFAULT_SETTINGS: SettingsState = {
  defaultTab: "properties",
  animationsEnabled: true,
  compactMode: false,
};

export function useSettings(key = "nessastay_settings") {
  const [settings, setSettings] = useState<SettingsState>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? { ...DEFAULT_SETTINGS, ...JSON.parse(item) } : DEFAULT_SETTINGS;
    } catch (error) {
      console.warn("Error reading localStorage", error);
      return DEFAULT_SETTINGS;
    }
  });

  const updateSettings = (newSettings: Partial<SettingsState>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        window.localStorage.setItem(key, JSON.stringify(updated));
      } catch (error) {
        console.warn("Error saving to localStorage", error);
      }
      return updated;
    });
  };

  // Sync state if localStorage changes in another tab
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
          setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(e.newValue) });
        } catch (error) {
          console.warn("Error parsing storage change", error);
        }
      }
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [key]);

  return { settings, updateSettings };
}
