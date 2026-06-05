// ============================================================
// NessaStay PMS — Protected Route (RBAC Guard v2 + Password Change)
// ============================================================

import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { AppModule, ROLE_PERMISSIONS, ROLE_LABELS } from "@/lib/types/auth";
import { ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProtectedRouteProps {
  children: ReactNode;
  module: AppModule;
}

export function ProtectedRoute({ children, module }: ProtectedRouteProps) {
  const { session, isLoading } = useAuth();
  const location = useLocation();

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="h-12 w-12 rounded-2xl bg-primary/20" />
          <p className="text-muted-foreground text-sm">Cargando...</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!session) {
    console.log(`🚫 RBAC — Acceso denegado a ${location.pathname}: No autenticado`);
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // ── PASSWORD CHANGE MIDDLEWARE ──
  // If the user must change their password, redirect to /change-password
  // EXCEPT if they're already on that page
  if (session.user.mustChangePassword && module !== "change_password") {
    console.log(`⚠️ RBAC — Redirigiendo a cambio de contraseña obligatorio (${session.user.username})`);
    return <Navigate to="/change-password" replace />;
  }

  // Check permission
  const permissions = ROLE_PERMISSIONS[session.user.role];
  const hasAccess = permissions.some((p) => p.module === module);

  console.log(
    `${hasAccess ? "✅" : "🚫"} RBAC — ${session.user.username || session.user.email} (${ROLE_LABELS[session.user.role]}) → ${module} [${location.pathname}] → ${hasAccess ? "PERMITIDO" : "DENEGADO"}`
  );

  if (!hasAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <div className="liquid-glass-strong ios-rounded p-8 max-w-md w-full text-center space-y-4">
          <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
            <ShieldX className="h-8 w-8 text-destructive" />
          </div>
          <h2 className="text-xl font-semibold">Acceso Denegado</h2>
          <p className="text-muted-foreground text-sm">
            Tu rol de <strong>{ROLE_LABELS[session.user.role]}</strong> no tiene permisos para acceder a este módulo.
          </p>
          <p className="text-muted-foreground text-xs">
            Módulo solicitado: <code className="bg-muted px-1.5 py-0.5 rounded">{module}</code>
          </p>
          <Button
            variant="outline"
            onClick={() => window.history.back()}
            className="mt-2"
          >
            Volver atrás
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
