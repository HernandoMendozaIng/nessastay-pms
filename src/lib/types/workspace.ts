// ============================================================
// NessaStay PMS — Smart Workspace Types
// ============================================================
import type { AvatarFullConfig } from "react-nice-avatar";

// We use AvatarFullConfig from react-nice-avatar as the avatar config directly
export type AvatarConfig = Partial<AvatarFullConfig>;

export type ThemeMode = "light" | "dark" | "system";
export type FontSize = "sm" | "md" | "lg";
export type LayoutDensity = "comfortable" | "compact";

export interface WorkspaceTheme {
  primaryColor: string; // The seed color (HEX) for the entire app theme
  mode: ThemeMode;
  fontSize: FontSize;
  density: LayoutDensity;
  animationsEnabled: boolean;
  language: "es" | "en" | "pt";
}

export interface DashboardWidgetConfig {
  id: string;
  visible: boolean;
  order: number;
}

export interface SmartWorkspaceState {
  avatar: AvatarConfig;
  theme: WorkspaceTheme;
  dashboard: DashboardWidgetConfig[];
  shortcuts: string[];
}

// Default configuration for a new user
export const DEFAULT_WORKSPACE_STATE: SmartWorkspaceState = {
  avatar: {
    sex: "man",
    faceColor: "#F9C9B6",
    earSize: "small",
    eyeStyle: "circle",
    noseStyle: "short",
    mouthStyle: "smile",
    shirtStyle: "hoody",
    glassesStyle: "none",
    hairColor: "#77311D",
    hairStyle: "normal",
    hatStyle: "none",
    hatColor: "#77311D",
    shirtColor: "#6BD9E9",
    bgColor: "#9287FF",
    isGradient: true,
  },
  theme: {
    primaryColor: "#6366f1",
    mode: "system",
    fontSize: "md",
    density: "comfortable",
    animationsEnabled: true,
    language: "es",
  },
  dashboard: [
    { id: "occupancy", visible: true, order: 0 },
    { id: "arrivals", visible: true, order: 1 },
    { id: "departures", visible: true, order: 2 },
    { id: "tasks", visible: true, order: 3 },
  ],
  shortcuts: ["/app/reservations", "/app/checkin", "/app/reports"],
};

// Hotel Life Achievement System
export type AvatarPose = "neutral" | "happy" | "thinking" | "waving" | "celebrating" | "surprised";
export type AchievementType = "anniversary" | "birthday" | "sales_goal" | "checkin_record" | "perfect_score";

export interface HotelLifeEvent {
  id: string;
  type: AchievementType;
  title: string;
  description: string;
  date: Date;
  viewed: boolean;
}

