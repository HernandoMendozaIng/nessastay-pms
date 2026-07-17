// ============================================================
// NessaStay PMS — Avatar Editor (react-nice-avatar)
// ============================================================
import { useCallback } from "react";
import Avatar, { genConfig } from "react-nice-avatar";
import type { AvatarFullConfig } from "react-nice-avatar";
import { useSmartWorkspace } from "@/contexts/SmartWorkspaceContext";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Shuffle } from "lucide-react";

type AvatarConfigKey = keyof AvatarFullConfig;

interface OptionGroupProps {
  label: string;
  options: { value: string; display: React.ReactNode; label?: string }[];
  value: string | undefined;
  onChange: (val: string) => void;
}

// --- Swatch / Option selectors ---
function OptionGroup({ label, options, value, onChange }: OptionGroupProps) {
  return (
    <div className="space-y-2">
      <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            title={opt.label || opt.value}
            className={`rounded-xl border-2 transition-all flex items-center justify-center ${
              value === opt.value
                ? "border-primary scale-110 shadow-md"
                : "border-transparent hover:border-border hover:scale-105"
            }`}
          >
            {opt.display}
          </button>
        ))}
      </div>
    </div>
  );
}

// --- Color swatch ---
function ColorSwatch({ color }: { color: string }) {
  return (
    <div
      className="w-8 h-8 rounded-lg shadow-sm"
      style={{ backgroundColor: color }}
    />
  );
}

// --- Mini avatar preview for style selection ---
function MiniAvatarPreview({ config, size = 52 }: { config: Partial<AvatarFullConfig>; size?: number }) {
  return (
    <Avatar
      style={{ width: size, height: size }}
      shape="circle"
      {...config}
    />
  );
}

// ─── DATA DEFINITIONS ────────────────────────────────────────

const FACE_COLORS = ["#F9C9B6", "#AC6651", "#FDDBB4", "#D08B5B", "#AE5D29", "#614335", "#EDB98A", "#FBD2C7"];
const HAIR_COLORS = ["#000000", "#77311D", "#FC909F", "#D2C3BA", "#F4D150", "#E0913A", "#B9B9B9", "#4A312C", "#A55728", "#2C1B18"];
const SHIRT_COLORS = ["#6BD9E9", "#FC909F", "#F4D150", "#77CC5F", "#E86C6C", "#9287FF", "#FF857F", "#2C1B18", "#F9C9B6", "#4B9BDE"];
const HAT_COLORS = ["#77311D", "#000000", "#FFFFFF", "#F4D150", "#FC909F", "#E86C6C", "#4B9BDE", "#9287FF"];
const BG_GRADIENTS = [
  { label: "Índigo", value: "#9287FF", pair: "#6BD9E9" },
  { label: "Rosa", value: "#FC909F", pair: "#F9C9B6" },
  { label: "Lima", value: "#77CC5F", pair: "#F4D150" },
  { label: "Cielo", value: "#6BD9E9", pair: "#9287FF" },
  { label: "Durazno", value: "#F4D150", pair: "#FC909F" },
  { label: "Noche", value: "#2C1B18", pair: "#77311D" },
  { label: "Coral", value: "#E86C6C", pair: "#F9C9B6" },
  { label: "Azul", value: "#4B9BDE", pair: "#6BD9E9" },
];

export function AvatarEditor() {
  const { state, updateAvatar } = useSmartWorkspace();
  const config = state.avatar as Partial<AvatarFullConfig>;

  const set = useCallback(
    (key: AvatarConfigKey, value: string | boolean) => {
      updateAvatar({ [key]: value });
    },
    [updateAvatar]
  );

  const randomize = () => {
    const random = genConfig();
    updateAvatar(random);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full min-h-0">
      
      {/* ── Preview Panel ─────────────────────────────── */}
      <div className="flex flex-col items-center justify-center gap-6 lg:w-56 shrink-0">
        <div className="relative group">
          <div className="rounded-[2rem] overflow-hidden shadow-2xl ring-4 ring-primary/20 transition-all duration-300 group-hover:ring-primary/50">
            <Avatar
              style={{ width: 160, height: 160 }}
              shape="circle"
              {...config}
            />
          </div>
        </div>

        <Button
          variant="outline"
          onClick={randomize}
          className="w-full gap-2 font-semibold border-dashed hover:border-primary hover:text-primary transition-colors"
        >
          <Shuffle className="h-4 w-4" />
          Diseño Aleatorio
        </Button>

        {/* Sex Toggle */}
        <div className="w-full grid grid-cols-2 gap-2">
          {(["man", "woman"] as const).map((sex) => (
            <button
              key={sex}
              onClick={() => set("sex", sex)}
              className={`py-3 rounded-xl text-[13px] font-semibold border-2 transition-all ${
                config.sex === sex
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border/50 text-muted-foreground hover:border-border"
              }`}
            >
              {sex === "man" ? "👨 Hombre" : "👩 Mujer"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Editor Controls ───────────────────────────── */}
      <ScrollArea className="flex-1 h-[420px] pr-4">
        <div className="space-y-7">

          {/* Hair Style */}
          <OptionGroup
            label="Estilo de Cabello"
            value={config.hairStyle}
            onChange={(v) => set("hairStyle", v)}
            options={[
              { value: "normal", label: "Normal", display: <MiniAvatarPreview config={{ ...config, hairStyle: "normal" }} /> },
              { value: "thick", label: "Tupido", display: <MiniAvatarPreview config={{ ...config, hairStyle: "thick" }} /> },
              { value: "mohawk", label: "Mohawk", display: <MiniAvatarPreview config={{ ...config, hairStyle: "mohawk" }} /> },
              { value: "womanLong", label: "Largo", display: <MiniAvatarPreview config={{ ...config, hairStyle: "womanLong" }} /> },
              { value: "womanShort", label: "Corto Mujer", display: <MiniAvatarPreview config={{ ...config, hairStyle: "womanShort" }} /> },
            ]}
          />

          {/* Hair Color */}
          <OptionGroup
            label="Color de Cabello"
            value={config.hairColor}
            onChange={(v) => set("hairColor", v)}
            options={HAIR_COLORS.map((c) => ({ value: c, display: <ColorSwatch color={c} /> }))}
          />

          {/* Face color */}
          <OptionGroup
            label="Tono de Piel"
            value={config.faceColor}
            onChange={(v) => set("faceColor", v)}
            options={FACE_COLORS.map((c) => ({ value: c, display: <ColorSwatch color={c} /> }))}
          />

          {/* Eyes */}
          <OptionGroup
            label="Ojos"
            value={config.eyeStyle}
            onChange={(v) => set("eyeStyle", v)}
            options={[
              { value: "circle", label: "Redondos", display: <MiniAvatarPreview config={{ ...config, eyeStyle: "circle" }} /> },
              { value: "oval", label: "Ovalados", display: <MiniAvatarPreview config={{ ...config, eyeStyle: "oval" }} /> },
              { value: "smile", label: "Felices", display: <MiniAvatarPreview config={{ ...config, eyeStyle: "smile" }} /> },
            ]}
          />

          {/* Mouth */}
          <OptionGroup
            label="Boca"
            value={config.mouthStyle}
            onChange={(v) => set("mouthStyle", v)}
            options={[
              { value: "laugh", label: "Risa", display: <MiniAvatarPreview config={{ ...config, mouthStyle: "laugh" }} /> },
              { value: "smile", label: "Sonrisa", display: <MiniAvatarPreview config={{ ...config, mouthStyle: "smile" }} /> },
              { value: "peace", label: "Peace", display: <MiniAvatarPreview config={{ ...config, mouthStyle: "peace" }} /> },
            ]}
          />

          {/* Nose */}
          <OptionGroup
            label="Nariz"
            value={config.noseStyle}
            onChange={(v) => set("noseStyle", v)}
            options={[
              { value: "short", label: "Pequeña", display: <MiniAvatarPreview config={{ ...config, noseStyle: "short" }} /> },
              { value: "long", label: "Prominente", display: <MiniAvatarPreview config={{ ...config, noseStyle: "long" }} /> },
              { value: "round", label: "Redonda", display: <MiniAvatarPreview config={{ ...config, noseStyle: "round" }} /> },
            ]}
          />

          {/* Ears */}
          <OptionGroup
            label="Orejas"
            value={config.earSize}
            onChange={(v) => set("earSize", v)}
            options={[
              { value: "small", label: "Pequeñas", display: <MiniAvatarPreview config={{ ...config, earSize: "small" }} /> },
              { value: "big", label: "Grandes", display: <MiniAvatarPreview config={{ ...config, earSize: "big" }} /> },
            ]}
          />

          {/* Glasses */}
          <OptionGroup
            label="Gafas"
            value={config.glassesStyle}
            onChange={(v) => set("glassesStyle", v)}
            options={[
              { value: "none", label: "Sin Gafas", display: <MiniAvatarPreview config={{ ...config, glassesStyle: "none" }} /> },
              { value: "round", label: "Redondas", display: <MiniAvatarPreview config={{ ...config, glassesStyle: "round" }} /> },
              { value: "square", label: "Cuadradas", display: <MiniAvatarPreview config={{ ...config, glassesStyle: "square" }} /> },
            ]}
          />

          {/* Hat */}
          <OptionGroup
            label="Sombrero / Gorro"
            value={config.hatStyle}
            onChange={(v) => set("hatStyle", v)}
            options={[
              { value: "none", label: "Ninguno", display: <MiniAvatarPreview config={{ ...config, hatStyle: "none" }} /> },
              { value: "beanie", label: "Gorro", display: <MiniAvatarPreview config={{ ...config, hatStyle: "beanie" }} /> },
              { value: "turban", label: "Turbante", display: <MiniAvatarPreview config={{ ...config, hatStyle: "turban" }} /> },
            ]}
          />

          {/* Hat color (only if hat is active) */}
          {config.hatStyle && config.hatStyle !== "none" && (
            <OptionGroup
              label="Color del Sombrero"
              value={config.hatColor}
              onChange={(v) => set("hatColor", v)}
              options={HAT_COLORS.map((c) => ({ value: c, display: <ColorSwatch color={c} /> }))}
            />
          )}

          {/* Shirt style */}
          <OptionGroup
            label="Ropa / Uniforme"
            value={config.shirtStyle}
            onChange={(v) => set("shirtStyle", v)}
            options={[
              { value: "hoody", label: "Sudadera", display: <MiniAvatarPreview config={{ ...config, shirtStyle: "hoody" }} /> },
              { value: "short", label: "Camiseta", display: <MiniAvatarPreview config={{ ...config, shirtStyle: "short" }} /> },
              { value: "polo", label: "Polo Formal", display: <MiniAvatarPreview config={{ ...config, shirtStyle: "polo" }} /> },
            ]}
          />

          {/* Shirt color */}
          <OptionGroup
            label="Color de Ropa"
            value={config.shirtColor}
            onChange={(v) => set("shirtColor", v)}
            options={SHIRT_COLORS.map((c) => ({ value: c, display: <ColorSwatch color={c} /> }))}
          />

          {/* Background */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Fondo del Avatar</p>
            <div className="flex flex-wrap gap-2">
              {BG_GRADIENTS.map((bg) => (
                <button
                  key={bg.value}
                  onClick={() => { set("bgColor", bg.value); set("isGradient", true); }}
                  title={bg.label}
                  className={`w-10 h-10 rounded-xl shadow-sm border-2 transition-all ${
                    config.bgColor === bg.value
                      ? "border-primary scale-110 shadow-md"
                      : "border-transparent hover:border-border hover:scale-105"
                  }`}
                  style={{ background: `linear-gradient(135deg, ${bg.value}, ${bg.pair})` }}
                />
              ))}
            </div>
          </div>

        </div>
      </ScrollArea>
    </div>
  );
}
