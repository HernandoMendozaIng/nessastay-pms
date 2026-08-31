// ============================================================
// NessaStay PMS — Reusable Confirm Dialog
// FASE 2: ITEM-2 — Diálogos de confirmación para acciones destructivas
// 
// USO:
//   <ConfirmDialog
//     open={showDelete}
//     onOpenChange={setShowDelete}
//     title="Eliminar habitación"
//     description="Esta acción no se puede deshacer."
//     confirmLabel="Sí, eliminar"
//     variant="destructive"
//     onConfirm={() => handleDelete(id)}
//   />
// ============================================================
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
import { AlertTriangle, Trash2, Info, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ConfirmDialogVariant = "destructive" | "warning" | "info" | "success";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmDialogVariant;
  onConfirm: () => void;
  isLoading?: boolean;
}

const variantConfig: Record<ConfirmDialogVariant, {
  iconBox: string;
  iconColor: string;
  Icon: React.ElementType;
  confirmClass: string;
}> = {
  destructive: {
    iconBox: "bg-destructive/10",
    iconColor: "text-destructive",
    Icon: Trash2,
    confirmClass: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  },
  warning: {
    iconBox: "bg-amber-500/10",
    iconColor: "text-amber-500",
    Icon: AlertTriangle,
    confirmClass: "bg-amber-500 text-white hover:bg-amber-600",
  },
  info: {
    iconBox: "bg-primary/10",
    iconColor: "text-primary",
    Icon: Info,
    confirmClass: "bg-primary text-primary-foreground hover:bg-primary/90",
  },
  success: {
    iconBox: "bg-emerald-500/10",
    iconColor: "text-emerald-500",
    Icon: CheckCircle2,
    confirmClass: "bg-emerald-500 text-white hover:bg-emerald-600",
  },
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  variant = "destructive",
  onConfirm,
  isLoading = false,
}: ConfirmDialogProps) {
  const cfg = variantConfig[variant];
  const IconComp = cfg.Icon;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-sm border-border/50 bg-background/95 backdrop-blur-xl shadow-2xl">
        <AlertDialogHeader>
          {/* Icon header */}
          <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center mx-auto mb-2", cfg.iconBox)}>
            <IconComp className={cn("h-6 w-6", cfg.iconColor)} />
          </div>
          <AlertDialogTitle className="text-center text-[16px]">
            {title}
          </AlertDialogTitle>
          {description && (
            <AlertDialogDescription className="text-center text-[13px] leading-relaxed text-muted-foreground">
              {description}
            </AlertDialogDescription>
          )}
        </AlertDialogHeader>

        <AlertDialogFooter className="flex gap-2 sm:flex-row mt-2">
          <AlertDialogCancel
            className="flex-1 h-9 text-[13px] border-border/50"
            disabled={isLoading}
          >
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            className={cn("flex-1 h-9 text-[13px] font-semibold", cfg.confirmClass)}
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Procesando..." : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
