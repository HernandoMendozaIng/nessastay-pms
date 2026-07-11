// ============================================================
// NessaStay PMS — Cambio de Contraseña Obligatorio
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, ShieldCheck, AlertTriangle, Check, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { validatePasswordStrength } from "@/lib/services/crypto-service";
import { ROLE_LABELS } from "@/lib/types/auth";

function getRedirectPath(role: string): string {
  switch (role) {
    case "super_admin": return "/superadmin/dashboard";
    case "tenant_admin":
    case "sub_admin": return "/admin/dashboard";
    case "receptionist": return "/app/dashboard";
    case "housekeeper": return "/app/housekeeping";
    case "waiter":
    case "chef": return "/app/restaurant";
    default: return "/app/dashboard";
  }
}

const ChangePassword = () => {
  const navigate = useNavigate();
  const { session, changePassword, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validation = validatePasswordStrength(newPassword);
  const passwordsMatch = newPassword === confirmPassword && newPassword.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.valid) {
      toast.error("La contraseña no cumple los requisitos de seguridad");
      return;
    }
    if (!passwordsMatch) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    setIsLoading(true);
    try {
      const result = await changePassword(currentPassword, newPassword);

      if (result.success) {
        toast.success("Contraseña actualizada exitosamente", {
          description: "Tu nueva contraseña ha sido guardada de forma segura.",
        });
        navigate(getRedirectPath(session?.user.role || "receptionist"));
      } else {
        toast.error("Error al cambiar la contraseña", {
          description: result.error,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const strengthChecks = [
    { label: "Mínimo 8 caracteres", met: newPassword.length >= 8 },
    { label: "Al menos 1 mayúscula", met: /[A-Z]/.test(newPassword) },
    { label: "Al menos 1 número", met: /[0-9]/.test(newPassword) },
    { label: "Al menos 1 carácter especial", met: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword) },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-amber-50/80 via-background to-orange-50/50 dark:from-background dark:via-amber-950/10 dark:to-background">
      {/* Ambient */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-amber-500/8 blur-[100px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-orange-500/8 blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[440px] mx-4"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.4 }}
          className="text-center mb-6"
        >
          <div className="h-16 w-16 mx-auto mb-4 rounded-2xl bg-amber-500/15 flex items-center justify-center">
            <ShieldCheck className="h-8 w-8 text-amber-600" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">
            Actualizar Contraseña
          </h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Por seguridad, debes establecer una nueva contraseña antes de continuar
          </p>
        </motion.div>

        {/* Alert */}
        {session?.user.mustChangePassword && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 mb-4"
          >
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-[12px] font-medium text-amber-700 dark:text-amber-400">
                Cambio obligatorio
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Hola <strong>{session.user.firstName}</strong>, tu cuenta requiere un cambio de contraseña.
                {session.user.loginCount <= 1 && " Es tu primer inicio de sesión."}
              </p>
            </div>
          </motion.div>
        )}

        {/* User info badge */}
        {session && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/40 mb-4"
          >
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-[12px] font-bold">
              {session.user.firstName[0]}{session.user.lastName[0]}
            </div>
            <div>
              <p className="text-[12px] font-medium">{session.user.firstName} {session.user.lastName}</p>
              <p className="text-[10px] text-muted-foreground">
                @{session.user.username} · {ROLE_LABELS[session.user.role]}
              </p>
            </div>
          </motion.div>
        )}

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
          className="liquid-glass-strong ios-rounded p-6"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="current" className="text-[12px] font-medium text-muted-foreground">
                Contraseña actual
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="current"
                  type="password"
                  placeholder="Ingresa tu contraseña actual"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-background/60 border-border/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new" className="text-[12px] font-medium text-muted-foreground">
                Nueva contraseña
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="new"
                  type="password"
                  placeholder="Crea una contraseña segura"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-background/60 border-border/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm" className="text-[12px] font-medium text-muted-foreground">
                Confirmar nueva contraseña
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="confirm"
                  type="password"
                  placeholder="Repite la nueva contraseña"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-background/60 border-border/50"
                />
              </div>
              {confirmPassword && !passwordsMatch && (
                <p className="text-destructive text-[11px] flex items-center gap-1">
                  <X className="h-3 w-3" /> Las contraseñas no coinciden
                </p>
              )}
            </div>

            {/* Strength indicators */}
            {newPassword.length > 0 && (
              <div className="space-y-1.5 p-3 rounded-xl bg-muted/30 border border-border/30">
                <p className="text-[11px] font-medium text-muted-foreground mb-1.5">
                  Requisitos de seguridad:
                </p>
                {strengthChecks.map((check) => (
                  <div key={check.label} className="flex items-center gap-2 text-[11px]">
                    {check.met ? (
                      <Check className="h-3 w-3 text-green-500" />
                    ) : (
                      <X className="h-3 w-3 text-muted-foreground/40" />
                    )}
                    <span className={check.met ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                      {check.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading || !validation.valid || !passwordsMatch || !currentPassword}
              className="w-full h-11 rounded-xl font-medium text-[14px] shadow-lg shadow-primary/20"
            >
              {isLoading ? "Actualizando..." : "Actualizar Contraseña"}
            </Button>
          </form>
        </motion.div>

        {/* Logout option */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-center mt-4"
        >
          <button
            onClick={() => { logout(); navigate("/login"); }}
            className="text-[12px] text-muted-foreground hover:text-foreground transition-colors underline-offset-2 hover:underline"
          >
            Cerrar sesión
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ChangePassword;
