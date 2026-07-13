// ============================================================
// NessaStay PMS — Super Admin: Impersonation
// ============================================================

import { SuperAdminLayout } from "@/components/SuperAdminLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_TENANTS, MOCK_PROPERTIES } from "@/services/tenants.service";
import { MOCK_USERS } from "@/services/users.service";
import { ROLE_LABELS } from "@/lib/types/auth";
import { UserCog, LogIn, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

function getRedirectForRole(role: string): string {
  switch (role) {
    case "tenant_admin":
    case "sub_admin":
      return "/admin/dashboard";
    case "receptionist":
      return "/app/dashboard";
    case "housekeeper":
      return "/app/housekeeping";
    case "waiter":
    case "chef":
      return "/app/restaurant";
    default:
      return "/app/dashboard";
  }
}

const SAImpersonate = () => {
  const { impersonateAs } = useAuth();
  const navigate = useNavigate();

  const handleImpersonate = (userId: string, userName: string, role: string) => {
    const success = impersonateAs(userId);
    if (success) {
      toast.success(`Impersonando a ${userName}`, {
        description: `Ahora estás viendo el sistema como ${ROLE_LABELS[role as keyof typeof ROLE_LABELS]}`,
      });
      navigate(getRedirectForRole(role));
    } else {
      toast.error("No se pudo iniciar la impersonación");
    }
  };

  // Group users by tenant -> property
  const tenantGroups = MOCK_TENANTS.map((tenant) => {
    const properties = MOCK_PROPERTIES.filter((p) => p.tenantId === tenant.id);
    const propertyGroups = properties.map((property) => {
      const users = MOCK_USERS.filter(
        (u) => u.propertyId === property.id && u.role !== "super_admin"
      );
      return { property, users };
    });
    return { tenant, propertyGroups };
  });

  return (
    <SuperAdminLayout>
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
              <UserCog className="h-6 w-6 text-purple-500" />
              Impersonar Usuario
            </h1>
            <p className="text-muted-foreground text-[13px] mt-0.5">
              Inicia sesión como cualquier usuario para auditar o dar soporte
            </p>
          </div>

          {tenantGroups.map(({ tenant, propertyGroups }) => (
            <GlassCard key={tenant.id}>
              <div className="flex items-center gap-2 mb-4">
                <Building2 className="h-4 w-4 text-purple-500" />
                <h3 className="text-[14px] font-semibold">{tenant.name}</h3>
              </div>

              {propertyGroups.map(({ property, users }) => (
                <div key={property.id} className="mb-4 last:mb-0">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-2 pl-1">
                    📍 {property.name} — {property.city}
                  </p>
                  <div className="space-y-1.5">
                    {users.map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center justify-between p-3 rounded-xl border border-border/30 hover:bg-muted/30 transition-colors"
                      >
                        <div>
                          <p className="text-[13px] font-medium">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {user.email} ·{" "}
                            <span className="font-medium">
                              {ROLE_LABELS[user.role]}
                            </span>
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-[11px] gap-1.5 hover:bg-purple-500/10 hover:text-purple-600 hover:border-purple-500/30"
                          onClick={() =>
                            handleImpersonate(
                              user.id,
                              `${user.firstName} ${user.lastName}`,
                              user.role
                            )
                          }
                        >
                          <LogIn className="h-3 w-3" /> Iniciar como...
                        </Button>
                      </div>
                    ))}
                    {users.length === 0 && (
                      <p className="text-[12px] text-muted-foreground text-center py-2">
                        Sin usuarios en esta sede
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </GlassCard>
          ))}
        </div>
      </ScrollArea>
    </SuperAdminLayout>
  );
};

export default SAImpersonate;
