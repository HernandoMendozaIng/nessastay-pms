// ============================================================
// NessaStay PMS — Admin: Properties Management
// ============================================================

import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_PROPERTIES, MOCK_SUBSCRIPTIONS } from "@/services/tenants.service";
import { MOCK_USERS } from "@/services/users.service";
import { PLAN_LABELS } from "@/lib/types/auth";
import { Building2, MapPin, Users, BedDouble } from "lucide-react";

const AdminProperties = () => {
  const { session } = useAuth();
  const tenantId = session?.tenant.id || "";
  const properties = MOCK_PROPERTIES.filter((p) => p.tenantId === tenantId);
  const plan = session?.tenant.plan || "dynamic";
  const sub = MOCK_SUBSCRIPTIONS.find(s => s.tenantId === tenantId);
  const limit = sub?.maxBranches || 1;

  return (
    <div className="h-full w-full">
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Gestión de Sedes</h1>
            <p className="text-muted-foreground text-[13px] mt-0.5">
              Administra las sucursales de {session?.tenant.name} — Plan {PLAN_LABELS[plan]} ({properties.length}/{limit} sedes)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {properties.map((prop) => {
              const propUsers = MOCK_USERS.filter((u) => u.propertyId === prop.id);
              return (
                <GlassCard key={prop.id} hover>
                  <div className="flex items-start gap-3">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-[15px] font-semibold">{prop.name}</h3>
                      <div className="flex flex-col gap-1 mt-2 text-[12px] text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3 w-3" /> {prop.address || prop.city}, {prop.country}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <BedDouble className="h-3 w-3" /> {prop.roomCount} habitaciones
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Users className="h-3 w-3" /> {propUsers.length} empleado(s)
                        </span>
                      </div>
                      <div className="mt-3 flex gap-1.5">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${prop.active ? "bg-green-500/15 text-green-600" : "bg-gray-500/15 text-gray-500"}`}>
                          {prop.active ? "Activa" : "Inactiva"}
                        </span>
                      </div>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default AdminProperties;
