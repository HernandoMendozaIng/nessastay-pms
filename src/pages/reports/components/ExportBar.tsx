// ============================================================
// NessaStay PMS — Export & Actions Bar
// ============================================================
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ExportFormat } from "@/lib/types/reports";
import { FileText, FileSpreadsheet, Printer, Share2, CalendarClock, PenTool, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ExportBarProps {
  onExport: (format: ExportFormat) => Promise<void>;
  disabled?: boolean;
}

export function ExportBar({ onExport, disabled }: ExportBarProps) {
  const [exporting, setExporting] = useState<ExportFormat | null>(null);

  const handleExport = async (format: ExportFormat) => {
    setExporting(format);
    try {
      await onExport(format);
    } catch (e) {
      toast.error("Error al exportar el informe");
    } finally {
      setExporting(null);
    }
  };

  const actions = [
    { id: "pdf" as ExportFormat, icon: FileText, label: "PDF", color: "text-red-500", variant: "default" as const },
    { id: "excel" as ExportFormat, icon: FileSpreadsheet, label: "Excel", color: "text-emerald-500", variant: "outline" as const },
    { id: "print" as ExportFormat, icon: Printer, label: "Imprimir", color: "text-foreground", variant: "outline" as const },
  ];

  const advancedActions = [
    { id: "share" as ExportFormat, icon: Share2, label: "Compartir" },
    { id: "schedule" as ExportFormat, icon: CalendarClock, label: "Programar" },
    { id: "sign" as ExportFormat, icon: PenTool, label: "Firmar" },
  ];

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-1 border-t border-border/40 mt-auto">
      
      {/* Primary Actions */}
      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        {actions.map(action => (
          <Button
            key={action.id}
            variant={action.variant}
            size="sm"
            onClick={() => handleExport(action.id)}
            disabled={disabled || exporting !== null}
            className={`h-8 text-[12px] font-medium gap-1.5 ${action.variant === 'outline' ? 'bg-background hover:bg-muted' : ''}`}
          >
            {exporting === action.id ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <action.icon className={`h-3.5 w-3.5 ${action.variant === 'outline' ? action.color : ''}`} />
            )}
            {action.label}
          </Button>
        ))}
      </div>

      {/* Advanced Actions */}
      <div className="flex items-center gap-1 w-full sm:w-auto justify-end">
        {advancedActions.map(action => (
          <Button
            key={action.id}
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground"
            onClick={() => handleExport(action.id)}
            disabled={disabled || exporting !== null}
            title={action.label}
          >
            <action.icon className="h-4 w-4" />
          </Button>
        ))}
      </div>
      
    </div>
  );
}
