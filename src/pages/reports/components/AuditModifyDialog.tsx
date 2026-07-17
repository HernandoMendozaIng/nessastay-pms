// ============================================================
// NessaStay PMS — Immutable Audit Modification Dialog
// ============================================================
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, Lock, FileSignature } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ReportDefinition } from "@/lib/types/reports";

interface AuditModifyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  report: ReportDefinition;
  onConfirm: (reason: string) => void;
}

export function AuditModifyDialog({ open, onOpenChange, report, onConfirm }: AuditModifyDialogProps) {
  const [reason, setReason] = useState("");

  const handleConfirm = () => {
    if (!reason.trim()) return;
    onConfirm(reason);
    setReason("");
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-md border-destructive/20 bg-background/95 backdrop-blur-xl">
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <AlertDialogTitle className="text-xl">
              ¿Modificar informe oficial?
            </AlertDialogTitle>
          </div>
          
          <AlertDialogDescription className="space-y-3 text-[13px] text-foreground/80">
            <p className="font-medium text-destructive">
              Esta acción no es recomendada por las políticas administrativas y tecnológicas del sistema.
            </p>
            <p>
              Está a punto de alterar datos en el informe <strong className="text-foreground">{report.name}</strong>.
            </p>
            <div className="bg-muted/50 p-3 rounded-lg border border-border/50 flex gap-3 text-muted-foreground mt-2">
              <Lock className="h-8 w-8 shrink-0 text-amber-500/70" />
              <p className="text-[12px] leading-relaxed">
                Las modificaciones realizadas quedarán registradas de forma <strong className="text-foreground">inmutable</strong> en el historial de auditorías del hotel incluyendo usuario, fecha, hora y valores anteriores.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="py-4">
          <label className="text-[12px] font-semibold text-foreground mb-1.5 block flex items-center gap-1.5">
            <FileSignature className="h-3.5 w-3.5" /> Motivo de la modificación (Obligatorio)
          </label>
          <Textarea 
            placeholder="Ej: Ajuste por error de digitación en factura #1234. Autorizado por Gerencia."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="text-[13px] resize-none h-20"
          />
        </div>

        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel className="h-9 text-[13px]">
            Cancelar Operación
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={(e) => {
              e.preventDefault();
              handleConfirm();
            }}
            disabled={reason.trim().length < 10}
            className="h-9 text-[13px] bg-destructive hover:bg-destructive/90"
          >
            Confirmar y Registrar en Log
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
