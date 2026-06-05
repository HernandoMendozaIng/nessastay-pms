// ============================================================
// NessaStay PMS — PDF Signature Mapper (Interactive Viewer)
// ============================================================

import { useState, useRef, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SignatureMapping } from "@/lib/types/auth";
import { ChevronLeft, ChevronRight, Crosshair, Trash2, Check, X, ZoomIn, ZoomOut, PenLine } from "lucide-react";
import { toast } from "sonner";

// We use a canvas-based demo PDF since we don't have real PDF files in the project
// In production, this would use pdfjs-dist to render actual PDFs

interface PdfSignatureMapperProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentTitle: string;
  existingMappings: SignatureMapping[];
  onSaveMappings: (mappings: SignatureMapping[]) => void;
}

// Generate a demo PDF page on canvas
function drawDemoPdfPage(ctx: CanvasRenderingContext2D, width: number, height: number, pageNum: number, title: string) {
  // Background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  // Header bar
  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(0, 0, width, 60);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 18px Inter, sans-serif";
  ctx.fillText("NessaStay PMS", 30, 38);
  ctx.font = "12px Inter, sans-serif";
  ctx.fillStyle = "#a0a0a0";
  ctx.fillText(`Documento: ${title}`, width - 300, 38);

  // Title
  ctx.fillStyle = "#111111";
  ctx.font = "bold 22px Inter, sans-serif";
  ctx.fillText(title, 30, 100);

  // Page indicator
  ctx.fillStyle = "#666666";
  ctx.font = "11px Inter, sans-serif";
  ctx.fillText(`Página ${pageNum} de 3`, width - 100, 100);

  // Separator
  ctx.strokeStyle = "#e0e0e0";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(30, 115);
  ctx.lineTo(width - 30, 115);
  ctx.stroke();

  // Body text simulation
  ctx.fillStyle = "#333333";
  ctx.font = "13px Inter, sans-serif";
  const lines = pageNum === 1 ? [
    "CAPÍTULO I — DISPOSICIONES GENERALES",
    "",
    "Artículo 1. El presente documento establece los términos y condiciones",
    "de hospedaje en el establecimiento hotelero, de conformidad con las",
    "normas vigentes del Ministerio de Comercio, Industria y Turismo.",
    "",
    "Artículo 2. El huésped declara conocer y aceptar las políticas de",
    "privacidad, seguridad y convivencia del establecimiento.",
    "",
    "Artículo 3. Se entiende por huésped a toda persona natural que",
    "contrate directamente los servicios de alojamiento ofrecidos.",
    "",
    "CAPÍTULO II — DERECHOS Y DEBERES DEL HUÉSPED",
    "",
    "Artículo 4. El huésped tiene derecho a:",
    "  a) Recibir un servicio de calidad acorde al tipo de habitación.",
    "  b) Acceder a las áreas comunes en los horarios establecidos.",
    "  c) Solicitar asistencia técnica para los equipos de la habitación.",
    "  d) Presentar quejas y sugerencias ante la administración.",
    "",
    "Artículo 5. Son deberes del huésped:",
    "  a) Mantener el orden y limpieza de la habitación asignada.",
    "  b) No alterar la tranquilidad de los demás huéspedes.",
    "  c) Reportar cualquier daño o irregularidad en las instalaciones.",
  ] : pageNum === 2 ? [
    "CAPÍTULO III — POLÍTICAS DE PRIVACIDAD",
    "",
    "Artículo 6. De acuerdo con la Ley 1581 de 2012 de Protección de",
    "Datos Personales de Colombia, el establecimiento se compromete a:",
    "",
    "  a) Recolectar datos personales únicamente con fines de registro",
    "     y cumplimiento de obligaciones legales.",
    "  b) No compartir información personal con terceros sin consentimiento.",
    "  c) Permitir al huésped ejercer sus derechos de acceso, rectificación",
    "     y cancelación de sus datos.",
    "",
    "Artículo 7. El huésped autoriza expresamente al hotel a:",
    "  a) Almacenar fotografía de su documento de identidad.",
    "  b) Enviar comunicaciones sobre servicios y promociones.",
    "",
    "CAPÍTULO IV — CONDICIONES ECONÓMICAS",
    "",
    "Artículo 8. Las tarifas vigentes se encuentran publicadas en recepción.",
    "Todo cargo adicional será notificado previamente al huésped.",
    "",
    "Artículo 9. El pago podrá realizarse en efectivo, tarjeta débito",
    "o crédito, o transferencia bancaria.",
  ] : [
    "CAPÍTULO V — DISPOSICIONES FINALES",
    "",
    "Artículo 10. Cualquier controversia derivada de la relación de",
    "hospedaje se resolverá conforme a la legislación colombiana.",
    "",
    "Artículo 11. El presente documento entra en vigencia a partir",
    "de la fecha de firma por parte del huésped.",
    "",
    "",
    "────────────────────────────────────────────────────────",
    "",
    "FIRMA DEL HUÉSPED:",
    "",
    "",
    "",
    "___________________________________",
    "Nombre completo",
    "",
    "Documento de identidad: ___________________",
    "",
    "Fecha: ___________________",
    "",
    "",
    "FIRMA DEL REPRESENTANTE DEL HOTEL:",
    "",
    "",
    "___________________________________",
  ];

  lines.forEach((line, i) => {
    if (line.startsWith("CAPÍTULO") || line.startsWith("FIRMA")) {
      ctx.font = "bold 14px Inter, sans-serif";
      ctx.fillStyle = "#111111";
    } else if (line.startsWith("Artículo")) {
      ctx.font = "bold 13px Inter, sans-serif";
      ctx.fillStyle = "#222222";
    } else {
      ctx.font = "13px Inter, sans-serif";
      ctx.fillStyle = "#444444";
    }
    ctx.fillText(line, 30, 140 + i * 22);
  });

  // Footer
  ctx.fillStyle = "#999999";
  ctx.font = "10px Inter, sans-serif";
  ctx.fillText("© NessaStay PMS — Documento generado automáticamente", 30, height - 20);
  ctx.fillText(`Página ${pageNum}`, width - 80, height - 20);
}

export function PdfSignatureMapper({
  open,
  onOpenChange,
  documentTitle,
  existingMappings,
  onSaveMappings,
}: PdfSignatureMapperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [mappings, setMappings] = useState<SignatureMapping[]>(existingMappings);
  const [pendingClick, setPendingClick] = useState<{ x: number; y: number; pageNumber: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isPlacing, setIsPlacing] = useState(false);
  const totalPages = 3;

  const canvasWidth = 595; // A4-ish
  const canvasHeight = 842;

  // Draw on canvas
  const drawPage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    drawDemoPdfPage(ctx, canvasWidth, canvasHeight, currentPage, documentTitle);

    // Draw existing signature zones for this page
    const pageMappings = mappings.filter((m) => m.pageNumber === currentPage);
    pageMappings.forEach((m) => {
      const x = m.x * canvasWidth;
      const y = m.y * canvasHeight;
      const w = m.width * canvasWidth;
      const h = m.height * canvasHeight;

      // Dashed rectangle
      ctx.setLineDash([6, 3]);
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);

      // Fill
      ctx.fillStyle = "rgba(99, 102, 241, 0.08)";
      ctx.fillRect(x, y, w, h);

      // Label
      ctx.fillStyle = "#6366f1";
      ctx.font = "bold 10px Inter, sans-serif";
      ctx.fillText(`✍ ${m.label}`, x + 4, y + 14);

      // Icon
      ctx.font = "16px sans-serif";
      ctx.fillText("✍", x + w - 22, y + h - 6);
    });

    // Draw pending click marker
    if (pendingClick && pendingClick.pageNumber === currentPage) {
      const px = pendingClick.x * canvasWidth;
      const py = pendingClick.y * canvasHeight;

      // Crosshair
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(px - 20, py);
      ctx.lineTo(px + 20, py);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, py - 20);
      ctx.lineTo(px, py + 20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Proposed zone
      const zw = 150;
      const zh = 50;
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.strokeRect(px - zw / 2, py - zh / 2, zw, zh);
      ctx.setLineDash([]);

      ctx.fillStyle = "rgba(239, 68, 68, 0.1)";
      ctx.fillRect(px - zw / 2, py - zh / 2, zw, zh);
    }
  }, [currentPage, mappings, pendingClick, documentTitle]);

  useEffect(() => {
    if (open) {
      setTimeout(drawPage, 100);
    }
  }, [open, drawPage]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isPlacing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvasWidth / rect.width;
    const scaleY = canvasHeight / rect.height;

    const x = ((e.clientX - rect.left) * scaleX) / canvasWidth;
    const y = ((e.clientY - rect.top) * scaleY) / canvasHeight;

    console.log("═══════════════════════════════════════════════════════════");
    console.log("📍 PDF MAPPER — Click detectado");
    console.log(`   Página: ${currentPage}`);
    console.log(`   Coordenadas normalizadas: X=${x.toFixed(4)}, Y=${y.toFixed(4)}`);
    console.log(`   Coordenadas pixel: X=${Math.round(x * canvasWidth)}, Y=${Math.round(y * canvasHeight)}`);
    console.log("═══════════════════════════════════════════════════════════");

    setPendingClick({ x, y, pageNumber: currentPage });
  };

  const confirmPlacement = () => {
    if (!pendingClick) return;

    const newMapping: SignatureMapping = {
      id: `sig${Date.now()}`,
      pageNumber: pendingClick.pageNumber,
      x: pendingClick.x - 0.126, // Center the zone
      y: pendingClick.y - 0.03,
      width: 0.252,
      height: 0.06,
      label: `Firma Huésped (P${pendingClick.pageNumber})`,
    };

    setMappings((prev) => [...prev, newMapping]);
    setPendingClick(null);
    setIsPlacing(false);

    console.log("✅ PDF MAPPER — Zona de firma confirmada:", newMapping);
    toast.success("Zona de firma configurada exitosamente");
  };

  const removeMapping = (id: string) => {
    setMappings((prev) => prev.filter((m) => m.id !== id));
    toast.success("Zona de firma eliminada");
  };

  const handleSave = () => {
    onSaveMappings(mappings);
    onOpenChange(false);
    toast.success(`${mappings.length} zona(s) de firma guardada(s)`);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PenLine className="h-5 w-5 text-primary" />
            Configurar Zona de Firma — {documentTitle}
          </DialogTitle>
          <DialogDescription>
            Haz clic en la zona exacta del documento donde debe ir la firma del huésped
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 flex flex-col gap-3 overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            {/* Page navigation */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline" size="icon" className="h-8 w-8"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-[12px] font-medium min-w-[80px] text-center">
                Página {currentPage} / {totalPages}
              </span>
              <Button
                variant="outline" size="icon" className="h-8 w-8"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Zoom */}
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}>
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="text-[11px] w-12 text-center">{Math.round(zoom * 100)}%</span>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setZoom((z) => Math.min(2, z + 0.1))}>
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
            </div>

            {/* Place button */}
            <Button
              variant={isPlacing ? "destructive" : "default"}
              size="sm"
              className="h-8 text-[12px] gap-1.5"
              onClick={() => { setIsPlacing(!isPlacing); setPendingClick(null); }}
            >
              <Crosshair className="h-3.5 w-3.5" />
              {isPlacing ? "Cancelar Colocación" : "📍 Colocar Firma"}
            </Button>
          </div>

          {/* Canvas area */}
          <div
            ref={containerRef}
            className="flex-1 overflow-auto rounded-xl border border-border/40 bg-muted/20 flex items-start justify-center p-4"
          >
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              onClick={handleCanvasClick}
              className={`shadow-xl rounded-lg transition-transform ${isPlacing ? "cursor-crosshair" : "cursor-default"}`}
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: "top center",
                maxWidth: "100%",
              }}
            />
          </div>

          {/* Pending confirmation */}
          {pendingClick && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 animate-in slide-in-from-bottom-2">
              <div className="flex items-center gap-2">
                <Crosshair className="h-4 w-4 text-amber-600" />
                <p className="text-[12px]">
                  ¿Colocar firma del huésped aquí?{" "}
                  <span className="text-muted-foreground">
                    (Página {pendingClick.pageNumber}, X: {(pendingClick.x * 100).toFixed(1)}%, Y: {(pendingClick.y * 100).toFixed(1)}%)
                  </span>
                </p>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" className="h-7 text-[11px] gap-1" onClick={confirmPlacement}>
                  <Check className="h-3 w-3" /> Confirmar
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-[11px] gap-1" onClick={() => setPendingClick(null)}>
                  <X className="h-3 w-3" /> Cancelar
                </Button>
              </div>
            </div>
          )}

          {/* Mappings list */}
          {mappings.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-muted-foreground">
                Zonas de firma configuradas ({mappings.length}):
              </p>
              <div className="flex flex-wrap gap-2">
                {mappings.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-primary/5 border border-primary/20 text-[11px]"
                  >
                    <span className="font-medium">{m.label}</span>
                    <span className="text-muted-foreground">
                      P{m.pageNumber} ({(m.x * 100).toFixed(0)}%, {(m.y * 100).toFixed(0)}%)
                    </span>
                    <button
                      onClick={() => removeMapping(m.id)}
                      className="text-destructive hover:text-destructive/80"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Save button */}
          <div className="flex justify-end gap-2 pt-2 border-t border-border/40">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave} className="gap-1.5">
              <Check className="h-4 w-4" />
              Guardar Zonas de Firma ({mappings.length})
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
