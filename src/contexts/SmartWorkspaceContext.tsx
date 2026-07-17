import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { SmartWorkspaceState, DEFAULT_WORKSPACE_STATE, HotelLifeEvent } from "@/lib/types/workspace";
import { generateThemeVariables, applyThemeVariables, resetThemeVariables } from "@/lib/utils/theme-generator";
import { useTheme } from "@/components/ThemeProvider";

interface SmartWorkspaceContextType {
  state: SmartWorkspaceState;
  updateState: (partial: Partial<SmartWorkspaceState>) => void;
  updateAvatar: (partial: Partial<SmartWorkspaceState["avatar"]>) => void;
  updateTheme: (partial: Partial<SmartWorkspaceState["theme"]>) => void;
  updateDashboard: (widgets: SmartWorkspaceState["dashboard"]) => void;
  triggerHotelLifeEvent: (event: Omit<HotelLifeEvent, "id" | "viewed" | "date">) => void;
  activeEvent: HotelLifeEvent | null;
  dismissActiveEvent: () => void;
}

const SmartWorkspaceContext = createContext<SmartWorkspaceContextType | undefined>(undefined);

const STORAGE_KEY = "nessastay_smart_workspace";

export function SmartWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  
  // 1. Initialize State from "Cloud" (simulated via LocalStorage)
  const [state, setState] = useState<SmartWorkspaceState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        // Deep merge with defaults to ensure new fields are added if schema changes
        const parsed = JSON.parse(stored);
        return {
          ...DEFAULT_WORKSPACE_STATE,
          ...parsed,
          avatar: { ...DEFAULT_WORKSPACE_STATE.avatar, ...(parsed.avatar || {}) },
          theme: { ...DEFAULT_WORKSPACE_STATE.theme, ...(parsed.theme || {}) },
        };
      }
    } catch (e) {
      console.error("Failed to parse Smart Workspace state from storage", e);
    }
    return DEFAULT_WORKSPACE_STATE;
  });

  const [activeEvent, setActiveEvent] = useState<HotelLifeEvent | null>(null);

  // 2. Auto-Sync to "Cloud" (LocalStorage) whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    // Here we would normally dispatch to a backend API: api.patch('/users/me/workspace', state)
  }, [state]);

  // 3. Dynamic Theming Engine
  useEffect(() => {
    // If the user hasn't modified the primary color from default (and we don't want to enforce custom),
    // we could skip this. But since it's dynamic, we apply it based on their theme.primaryColor.
    
    // Determine actual mode for generation
    let isDark = false;
    if (state.theme.mode === "system") {
      isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    } else {
      isDark = state.theme.mode === "dark";
    }

    // Apply the algorithm
    if (state.theme.primaryColor !== "#6366f1") { // If not default tailwind indigo
      const vars = generateThemeVariables(state.theme.primaryColor, isDark);
      applyThemeVariables(vars);
    } else {
      // If they revert to default, remove inline styles so CSS file takes over
      resetThemeVariables();
    }

    // Apply font size class to body
    document.body.classList.remove("text-sm", "text-base", "text-lg");
    if (state.theme.fontSize === "sm") document.body.classList.add("text-sm");
    if (state.theme.fontSize === "md") document.body.classList.add("text-base");
    if (state.theme.fontSize === "lg") document.body.classList.add("text-lg");

    return () => resetThemeVariables();
  }, [state.theme.primaryColor, state.theme.mode, theme, state.theme.fontSize]);

  // 4. Update functions
  const updateState = useCallback((partial: Partial<SmartWorkspaceState>) => {
    setState(prev => ({ ...prev, ...partial }));
  }, []);

  const updateAvatar = useCallback((partial: Partial<SmartWorkspaceState["avatar"]>) => {
    setState(prev => ({ ...prev, avatar: { ...prev.avatar, ...partial } }));
  }, []);

  const updateTheme = useCallback((partial: Partial<SmartWorkspaceState["theme"]>) => {
    setState(prev => ({ ...prev, theme: { ...prev.theme, ...partial } }));
  }, []);

  const updateDashboard = useCallback((widgets: SmartWorkspaceState["dashboard"]) => {
    setState(prev => ({ ...prev, dashboard: widgets }));
  }, []);

  // 5. Hotel Life Engine
  const triggerHotelLifeEvent = useCallback((eventPayload: Omit<HotelLifeEvent, "id" | "viewed" | "date">) => {
    const newEvent: HotelLifeEvent = {
      ...eventPayload,
      id: `hle-${Date.now()}`,
      date: new Date(),
      viewed: false,
    };
    setActiveEvent(newEvent);
  }, []);

  const dismissActiveEvent = useCallback(() => {
    setActiveEvent(null);
  }, []);

  return (
    <SmartWorkspaceContext.Provider value={{
      state,
      updateState,
      updateAvatar,
      updateTheme,
      updateDashboard,
      triggerHotelLifeEvent,
      activeEvent,
      dismissActiveEvent
    }}>
      {children}
    </SmartWorkspaceContext.Provider>
  );
}

export function useSmartWorkspace() {
  const context = useContext(SmartWorkspaceContext);
  if (context === undefined) {
    throw new Error("useSmartWorkspace must be used within a SmartWorkspaceProvider");
  }
  return context;
}
