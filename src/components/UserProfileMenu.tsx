import { useState, useEffect } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Check, Palette, User } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

const PRIMARY_COLORS = [
  { label: "Azul", hsl: "215 90% 56%", hslDark: "215 90% 60%", hex: "#3B82F6", accent: "215 80% 95%", accentDark: "215 30% 18%" },
  { label: "Violeta", hsl: "265 83% 57%", hslDark: "265 83% 62%", hex: "#8B5CF6", accent: "265 80% 95%", accentDark: "265 30% 18%" },
  { label: "Rosa", hsl: "330 81% 60%", hslDark: "330 81% 65%", hex: "#EC4899", accent: "330 80% 95%", accentDark: "330 30% 18%" },
  { label: "Verde", hsl: "152 60% 42%", hslDark: "152 55% 48%", hex: "#22C55E", accent: "152 60% 94%", accentDark: "152 30% 16%" },
  { label: "Naranja", hsl: "25 95% 53%", hslDark: "25 95% 58%", hex: "#F97316", accent: "25 90% 94%", accentDark: "25 30% 18%" },
  { label: "Rojo", hsl: "0 72% 51%", hslDark: "0 72% 56%", hex: "#EF4444", accent: "0 70% 95%", accentDark: "0 30% 18%" },
  { label: "Cyan", hsl: "190 95% 39%", hslDark: "190 90% 50%", hex: "#06B6D4", accent: "190 80% 94%", accentDark: "190 30% 16%" },
  { label: "Ámbar", hsl: "38 92% 50%", hslDark: "38 92% 55%", hex: "#F59E0B", accent: "38 90% 94%", accentDark: "38 30% 18%" },
  { label: "Índigo", hsl: "239 84% 67%", hslDark: "239 84% 72%", hex: "#6366F1", accent: "239 80% 95%", accentDark: "239 30% 18%" },
  { label: "Esmeralda", hsl: "160 84% 39%", hslDark: "160 80% 45%", hex: "#10B981", accent: "160 70% 94%", accentDark: "160 30% 16%" },
  { label: "Coral", hsl: "12 76% 61%", hslDark: "12 76% 66%", hex: "#F87171", accent: "12 70% 95%", accentDark: "12 30% 18%" },
  { label: "Lima", hsl: "84 81% 44%", hslDark: "84 81% 50%", hex: "#84CC16", accent: "84 70% 94%", accentDark: "84 30% 16%" },
  { label: "Magenta", hsl: "292 84% 61%", hslDark: "292 84% 66%", hex: "#D946EF", accent: "292 80% 95%", accentDark: "292 30% 18%" },
  { label: "Turquesa", hsl: "174 72% 46%", hslDark: "174 72% 52%", hex: "#2DD4BF", accent: "174 70% 94%", accentDark: "174 30% 16%" },
  { label: "Oro", hsl: "45 93% 47%", hslDark: "45 93% 52%", hex: "#EAB308", accent: "45 90% 94%", accentDark: "45 30% 18%" },
  { label: "Pizarra", hsl: "215 16% 47%", hslDark: "215 16% 55%", hex: "#64748B", accent: "215 20% 95%", accentDark: "215 15% 18%" },
];

type AvatarSkin = string;

const AVATAR_SKINS: { id: AvatarSkin; label: string; emoji: string }[] = [
  { id: "m1", label: "Hombre joven", emoji: "👨🏻" },
  { id: "m2", label: "Hombre", emoji: "👨🏽" },
  { id: "m3", label: "Hombre maduro", emoji: "👨🏿" },
  { id: "m4", label: "Hombre barba", emoji: "🧔🏻" },
  { id: "m5", label: "Hombre pelo rizado", emoji: "👨🏽‍🦱" },
  { id: "m6", label: "Hombre mayor", emoji: "👴🏻" },
  { id: "f1", label: "Mujer joven", emoji: "👩🏻" },
  { id: "f2", label: "Mujer", emoji: "👩🏽" },
  { id: "f3", label: "Mujer madura", emoji: "👩🏿" },
  { id: "f4", label: "Mujer pelo rojo", emoji: "👩🏻‍🦰" },
  { id: "f5", label: "Mujer pelo rizado", emoji: "👩🏽‍🦱" },
  { id: "f6", label: "Mujer mayor", emoji: "👵🏻" },
  { id: "p1", label: "Profesional", emoji: "🧑🏻‍💼" },
  { id: "p2", label: "Técnico", emoji: "🧑🏽‍🔧" },
  { id: "p3", label: "Chef", emoji: "🧑🏻‍🍳" },
  { id: "p4", label: "Médico", emoji: "🧑🏽‍⚕️" },
];

interface UserProfile {
  name: string;
  initials: string;
  avatarSkin: AvatarSkin;
  primaryColor: string;
}

function getStoredProfile(): UserProfile {
  const stored = localStorage.getItem("nessastay-user-profile");
  if (stored) {
    const parsed = JSON.parse(stored);
    return {
      name: parsed.name || "Admin",
      initials: parsed.initials || "AD",
      avatarSkin: parsed.avatarSkin || "m1",
      primaryColor: parsed.primaryColor || "215 90% 56%",
    };
  }
  return { name: "Admin", initials: "AD", avatarSkin: "m1", primaryColor: "215 90% 56%" };
}

function saveProfile(profile: UserProfile) {
  localStorage.setItem("nessastay-user-profile", JSON.stringify(profile));
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile>(getStoredProfile);

  useEffect(() => {
    applyPrimaryColor(profile.primaryColor);
  }, [profile.primaryColor]);

  const updateProfile = (partial: Partial<UserProfile>) => {
    const updated = { ...profile, ...partial };
    if (partial.name) {
      updated.initials = partial.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
    }
    setProfile(updated);
    saveProfile(updated);
    if (partial.primaryColor) applyPrimaryColor(partial.primaryColor);
  };

  return { profile, updateProfile };
}

function applyPrimaryColor(hsl: string) {
  const root = document.documentElement;
  const color = PRIMARY_COLORS.find((c) => c.hsl === hsl);
  const isDark = root.classList.contains("dark");

  root.style.setProperty("--primary", isDark && color ? color.hslDark : hsl);
  root.style.setProperty("--ring", isDark && color ? color.hslDark : hsl);
  root.style.setProperty("--sidebar-primary", isDark && color ? color.hslDark : hsl);
  root.style.setProperty("--sidebar-ring", isDark && color ? color.hslDark : hsl);
  root.style.setProperty("--accent-foreground", isDark && color ? color.hslDark : hsl);
  root.style.setProperty("--info", isDark && color ? color.hslDark : hsl);

  if (color) {
    root.style.setProperty("--sidebar-accent", isDark ? color.accentDark : color.accent);
    root.style.setProperty("--sidebar-accent-foreground", isDark ? color.hslDark : hsl);
  }
}

function AvatarDisplay({ skin, size = "md", primaryColor }: { skin: AvatarSkin; size?: "sm" | "md" | "lg"; primaryColor?: string }) {
  const avatar = AVATAR_SKINS.find((a) => a.id === skin) || AVATAR_SKINS[0];
  const color = PRIMARY_COLORS.find((c) => c.hsl === primaryColor);
  const sizeClasses = { sm: "h-7 w-7 text-base", md: "h-9 w-9 text-xl", lg: "h-12 w-12 text-2xl" };

  return (
    <div
      className={cn("rounded-2xl flex items-center justify-center shrink-0 shadow-md transition-all duration-300", sizeClasses[size])}
      style={{
        background: `linear-gradient(135deg, ${color?.hex || "#3B82F6"}33, ${color?.hex || "#3B82F6"}18)`,
        border: `2px solid ${color?.hex || "#3B82F6"}44`,
      }}
    >
      <span className="leading-none">{avatar.emoji}</span>
    </div>
  );
}

interface UserProfileMenuProps {
  collapsed: boolean;
  profile: UserProfile;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
}

export function UserProfileMenu({ collapsed, profile, onUpdateProfile }: UserProfileMenuProps) {
  const [nameInput, setNameInput] = useState(profile.name);
  const activeColor = PRIMARY_COLORS.find((c) => c.hsl === profile.primaryColor);

  const handleSaveName = () => {
    if (!nameInput.trim()) return;
    onUpdateProfile({ name: nameInput.trim() });
    toast.success("Nombre actualizado");
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="flex items-center gap-2.5 rounded-xl px-2 py-2 text-[13px] text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-all duration-200 w-full"
          style={{ borderLeft: `3px solid ${activeColor?.hex || "#3B82F6"}` }}
        >
          <AvatarDisplay skin={profile.avatarSkin} size="sm" primaryColor={profile.primaryColor} />
          {!collapsed && <span className="text-[13px] font-medium truncate">{profile.name}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent side="top" align="start" className="w-80 p-0 overflow-hidden">
        <div
          className="px-4 py-3 flex items-center gap-3"
          style={{ background: `linear-gradient(135deg, ${activeColor?.hex || "#3B82F6"}20, ${activeColor?.hex || "#3B82F6"}08)` }}
        >
          <AvatarDisplay skin={profile.avatarSkin} size="lg" primaryColor={profile.primaryColor} />
          <div>
            <div className="text-[15px] font-semibold">{profile.name}</div>
            <div className="text-[11px] text-muted-foreground">Personalización del perfil</div>
          </div>
        </div>

        <ScrollArea className="max-h-[400px]">
          <div className="p-4 space-y-4">
            {/* Name */}
            <div className="space-y-1.5">
              <Label className="text-[12px] flex items-center gap-1.5">
                <User className="h-3 w-3" /> Nombre
              </Label>
              <div className="flex gap-1.5">
                <Input value={nameInput} onChange={(e) => setNameInput(e.target.value)} className="h-8 text-[13px]" onKeyDown={(e) => e.key === "Enter" && handleSaveName()} />
                <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" onClick={handleSaveName}>
                  <Check className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <Separator />

            {/* Avatar skin */}
            <div className="space-y-2">
              <Label className="text-[12px]">Avatar</Label>
              <div className="grid grid-cols-8 gap-1.5">
                {AVATAR_SKINS.map((skin) => {
                  const isActive = profile.avatarSkin === skin.id;
                  return (
                    <button
                      key={skin.id}
                      onClick={() => onUpdateProfile({ avatarSkin: skin.id })}
                      className={cn(
                        "flex flex-col items-center p-1 rounded-xl transition-all",
                        isActive ? "bg-primary/15 ring-2 ring-primary/40 scale-110" : "hover:bg-accent/60 hover:scale-105"
                      )}
                      title={skin.label}
                    >
                      <span className="text-lg">{skin.emoji}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Separator />

            {/* Primary color */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-muted-foreground" />
                <Label className="text-[12px]">Color principal</Label>
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {PRIMARY_COLORS.map((color) => {
                  const isActive = profile.primaryColor === color.hsl;
                  return (
                    <button
                      key={color.hex}
                      onClick={() => onUpdateProfile({ primaryColor: color.hsl })}
                      className="flex flex-col items-center gap-0.5 group"
                      title={color.label}
                    >
                      <div
                        className={cn(
                          "h-7 w-7 rounded-lg transition-all duration-300 flex items-center justify-center",
                          isActive ? "ring-2 ring-offset-1 ring-offset-background scale-110 shadow-lg" : "hover:scale-110 hover:shadow-md"
                        )}
                        style={{
                          backgroundColor: color.hex,
                          boxShadow: isActive ? `0 4px 16px ${color.hex}60` : undefined,
                        }}
                      >
                        {isActive && <Check className="h-3 w-3 text-white drop-shadow" />}
                      </div>
                      <span className={cn("text-[8px] transition-colors", isActive ? "text-foreground font-semibold" : "text-muted-foreground")}>
                        {color.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
