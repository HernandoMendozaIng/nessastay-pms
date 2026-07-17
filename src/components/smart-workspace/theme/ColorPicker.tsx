// ============================================================
// NessaStay PMS — Immersive Color Picker (Figma/iOS style)
// ============================================================
import { useState, useEffect, useRef, useCallback } from "react";
import { useSmartWorkspace } from "@/contexts/SmartWorkspaceContext";
import { hexToHSL, getContrastForeground } from "@/lib/utils/theme-generator";

// ─── Curated Color Palette ────────────────────────────────────
const PALETTE: { name: string; colors: string[] }[] = [
  {
    name: "Azules y Violetas",
    colors: ["#6366f1", "#4f46e5", "#7c3aed", "#8b5cf6", "#a78bfa", "#0ea5e9", "#0284c7", "#1d4ed8", "#3b82f6"],
  },
  {
    name: "Verdes y Esmeraldas",
    colors: ["#10b981", "#059669", "#16a34a", "#15803d", "#22c55e", "#65a30d", "#84cc16", "#4ade80", "#34d399"],
  },
  {
    name: "Rojos y Rosas",
    colors: ["#e11d48", "#be185d", "#db2777", "#ec4899", "#f43f5e", "#ef4444", "#dc2626", "#b91c1c", "#f97316"],
  },
  {
    name: "Dorados y Tierra",
    colors: ["#d97706", "#b45309", "#92400e", "#f59e0b", "#eab308", "#ca8a04", "#a16207", "#713f12", "#854d0e"],
  },
  {
    name: "Grises y Pizarra",
    colors: ["#475569", "#334155", "#1e293b", "#64748b", "#94a3b8", "#6b7280", "#4b5563", "#374151", "#1f2937"],
  },
];

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x: number) => Math.round(255 * x).toString(16).padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

// ─── Gradient canvas picker ───────────────────────────────────
function GradientCanvas({ hue, onPickColor }: { hue: number; onPickColor: (hex: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDragging = useRef(false);
  const [markerPos, setMarkerPos] = useState({ x: 0.8, y: 0.2 });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height } = canvas;

    // White → color gradient (left to right)
    const hGradient = ctx.createLinearGradient(0, 0, width, 0);
    hGradient.addColorStop(0, "white");
    hGradient.addColorStop(1, `hsl(${hue}, 100%, 50%)`);
    ctx.fillStyle = hGradient;
    ctx.fillRect(0, 0, width, height);

    // Transparent → black gradient (top to bottom)
    const vGradient = ctx.createLinearGradient(0, 0, 0, height);
    vGradient.addColorStop(0, "rgba(0,0,0,0)");
    vGradient.addColorStop(1, "black");
    ctx.fillStyle = vGradient;
    ctx.fillRect(0, 0, width, height);
  }, [hue]);

  useEffect(() => draw(), [draw]);

  const pickFromPos = useCallback(
    (x: number, y: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { width, height } = canvas;
      const normX = Math.max(0, Math.min(1, x / width));
      const normY = Math.max(0, Math.min(1, y / height));
      setMarkerPos({ x: normX, y: normY });

      // Calculate HSL
      const s = normX * 100;
      const l = (1 - normY) * (100 - s / 2);
      const hex = hslToHex(hue, s > 0 ? (l < 100 ? (s / ((l < 50 ? l : 100 - l) * 2 / 100 + s)) * 100 : 0) : 0, l);
      onPickColor(hex);
    },
    [hue, onPickColor]
  );

  const getCanvasPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  return (
    <div className="relative w-full h-36 rounded-xl overflow-hidden cursor-crosshair touch-none shadow-inner">
      <canvas
        ref={canvasRef}
        width={400}
        height={144}
        className="w-full h-full"
        onMouseDown={(e) => { isDragging.current = true; pickFromPos(getCanvasPos(e).x, getCanvasPos(e).y); }}
        onMouseMove={(e) => { if (isDragging.current) pickFromPos(getCanvasPos(e).x, getCanvasPos(e).y); }}
        onMouseUp={() => { isDragging.current = false; }}
        onMouseLeave={() => { isDragging.current = false; }}
      />
      {/* Marker */}
      <div
        className="absolute w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-lg pointer-events-none"
        style={{ left: `${markerPos.x * 100}%`, top: `${markerPos.y * 100}%` }}
      />
    </div>
  );
}

// ─── Hue Slider ───────────────────────────────────────────────
function HueSlider({ hue, onHueChange }: { hue: number; onHueChange: (h: number) => void }) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const pickHue = useCallback((clientX: number) => {
    const el = sliderRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onHueChange(Math.round(pct * 360));
  }, [onHueChange]);

  return (
    <div
      ref={sliderRef}
      className="relative h-4 rounded-full cursor-pointer shadow-inner"
      style={{
        background: "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)",
      }}
      onMouseDown={(e) => { isDragging.current = true; pickHue(e.clientX); }}
      onMouseMove={(e) => { if (isDragging.current) pickHue(e.clientX); }}
      onMouseUp={() => { isDragging.current = false; }}
      onMouseLeave={() => { isDragging.current = false; }}
    >
      <div
        className="absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white shadow-md border border-border pointer-events-none"
        style={{ left: `${(hue / 360) * 100}%`, transform: "translate(-50%, -50%)" }}
      />
    </div>
  );
}

// ─── Main Color Picker ────────────────────────────────────────
export function ColorPicker() {
  const { state, updateTheme } = useSmartWorkspace();
  const [hue, setHue] = useState(() => {
    try {
      return hexToHSL(state.theme.primaryColor)[0];
    } catch {
      return 240;
    }
  });
  const [hexInput, setHexInput] = useState(state.theme.primaryColor);

  useEffect(() => {
    setHexInput(state.theme.primaryColor);
  }, [state.theme.primaryColor]);

  const handleColorChange = (hex: string) => {
    setHexInput(hex);
    updateTheme({ primaryColor: hex });
  };

  const handleHexInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = "#" + e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
    setHexInput(raw);
    if (/^#([0-9A-F]{6})$/i.test(raw)) {
      updateTheme({ primaryColor: raw });
      setHue(hexToHSL(raw)[0]);
    }
  };

  // Contrast preview
  let fgColor = "#ffffff";
  try {
    if (/^#([0-9A-F]{6})$/i.test(state.theme.primaryColor)) {
      const hsl = hexToHSL(state.theme.primaryColor);
      fgColor = getContrastForeground(hsl)[2] > 50 ? "#ffffff" : "#020817";
    }
  } catch { /* ignore */ }

  return (
    <div className="space-y-6">
      {/* Preview Bar */}
      <div
        className="w-full h-20 rounded-2xl flex items-center justify-between px-6 shadow-lg transition-colors duration-300 relative overflow-hidden"
        style={{ backgroundColor: state.theme.primaryColor }}
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-black/10 to-white/10 pointer-events-none rounded-2xl" />
        <span className="font-bold text-xl tracking-tight z-10" style={{ color: fgColor }}>
          NessaStay PMS
        </span>
        <div className="flex items-center gap-3 z-10">
          {/* Tiny fake buttons to show contrast */}
          <div className="h-7 w-16 rounded-lg bg-white/20 flex items-center justify-center">
            <span className="text-[11px] font-medium" style={{ color: fgColor }}>Guardar</span>
          </div>
          <div className="h-7 w-16 rounded-lg border border-white/40 flex items-center justify-center">
            <span className="text-[11px] font-medium" style={{ color: fgColor }}>Cancelar</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* LEFT: Canvas Picker */}
        <div className="space-y-4">
          <GradientCanvas hue={hue} onPickColor={handleColorChange} />
          <HueSlider hue={hue} onHueChange={(h) => { setHue(h); handleColorChange(hslToHex(h, 80, 55)); }} />

          {/* HEX Input */}
          <div className="flex items-center gap-2 bg-muted/50 rounded-xl px-3 py-2 border border-border/50">
            <div
              className="h-7 w-7 rounded-md shadow-sm shrink-0 border border-border/30"
              style={{ backgroundColor: state.theme.primaryColor }}
            />
            <span className="text-muted-foreground font-mono text-sm">#</span>
            <input
              type="text"
              value={hexInput.replace("#", "").toUpperCase()}
              onChange={handleHexInput}
              className="flex-1 bg-transparent font-mono text-sm uppercase tracking-widest focus:outline-none"
              maxLength={6}
              placeholder="6366F1"
            />
            {/* Native color picker trigger hidden behind the swatch */}
            <label className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground transition-colors font-medium">
              Explorar
              <input
                type="color"
                value={state.theme.primaryColor}
                onChange={(e) => { handleColorChange(e.target.value); setHue(hexToHSL(e.target.value)[0]); }}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {/* RIGHT: Curated Palette */}
        <div className="space-y-5 overflow-y-auto max-h-[280px] pr-2">
          {PALETTE.map((group) => (
            <div key={group.name} className="space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{group.name}</p>
              <div className="flex flex-wrap gap-2">
                {group.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => { handleColorChange(color); setHue(hexToHSL(color)[0]); }}
                    className={`w-8 h-8 rounded-lg shadow-sm transition-all ${
                      state.theme.primaryColor.toLowerCase() === color
                        ? "ring-2 ring-offset-2 ring-primary scale-110"
                        : "hover:scale-110 hover:shadow-md"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground text-center">
        El sistema genera automáticamente toda la paleta accesible a partir de este color.
        Garantiza contraste WCAG AA en modo claro y oscuro.
      </p>
    </div>
  );
}
