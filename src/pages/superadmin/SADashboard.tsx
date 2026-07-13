// ============================================================
// NessaStay PMS — Super Admin Dashboard (SaaS Metrics)
// ============================================================

import { SuperAdminLayout } from "@/components/SuperAdminLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MOCK_TENANTS, MOCK_SUBSCRIPTIONS, MOCK_PROPERTIES } from "@/services/tenants.service";
import { MOCK_USERS } from "@/services/users.service";
import { MOCK_TICKETS } from "@/services/tickets.service";
import { TrendingUp, Building2, Users, CreditCard, LifeBuoy, DollarSign } from "lucide-react";

const SADashboard = () => {
  // Compute SaaS metrics
  const activeSubs = MOCK_SUBSCRIPTIONS.filter((s) => s.status === "active");
  const pastDueSubs = MOCK_SUBSCRIPTIONS.filter((s) => s.status === "past_due");
  const mrr = activeSubs.reduce((acc, s) => acc + s.priceMonthly, 0);
  const totalRevenue = MOCK_SUBSCRIPTIONS.reduce((acc, s) => acc + s.priceMonthly, 0);
  const totalUsers = MOCK_USERS.filter((u) => u.role !== "super_admin").length;
  const openTickets = MOCK_TICKETS.filter((t) => t.status === "open" || t.status === "in_progress").length;

  const kpis = [
    {
      label: "MRR",
      value: `$${(mrr / 1000).toFixed(0)}K`,
      sub: `${mrr.toLocaleString("es-CO")} COP`,
      icon: DollarSign,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      label: "Suscripciones Activas",
      value: activeSubs.length.toString(),
      sub: `${pastDueSubs.length} pendientes de pago`,
      icon: CreditCard,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Empresas",
      value: MOCK_TENANTS.filter((t) => t.active).length.toString(),
      sub: `${MOCK_PROPERTIES.length} sedes totales`,
      icon: Building2,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      label: "Usuarios Totales",
      value: totalUsers.toString(),
      sub: "En todas las empresas",
      icon: Users,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
    },
    {
      label: "Revenue Total",
      value: `$${(totalRevenue / 1000).toFixed(0)}K`,
      sub: `${totalRevenue.toLocaleString("es-CO")} COP/mes`,
      icon: TrendingUp,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      label: "Tickets Abiertos",
      value: openTickets.toString(),
      sub: `${MOCK_TICKETS.filter((t) => t.priority === "critical").length} críticos`,
      icon: LifeBuoy,
      color: "text-red-500",
      bg: "bg-red-500/10",
    },
  ];

  return (
    <SuperAdminLayout>
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard SaaS</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Métricas globales de la plataforma NessaStay
            </p>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {kpis.map((kpi) => (
              <GlassCard key={kpi.label} hover>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      {kpi.label}
                    </p>
                    <p className="text-2xl font-bold mt-1">{kpi.value}</p>
                    <p className="text-[12px] text-muted-foreground mt-0.5">
                      {kpi.sub}
                    </p>
                  </div>
                  <div
                    className={`h-10 w-10 rounded-xl ${kpi.bg} flex items-center justify-center`}
                  >
                    <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Tenants Overview */}
          <GlassCard>
            <h3 className="text-[14px] font-semibold mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-purple-500" />
              Empresas Registradas
            </h3>
            <div className="space-y-3">
              {MOCK_TENANTS.map((tenant) => {
                const props = MOCK_PROPERTIES.filter((p) => p.tenantId === tenant.id);
                const users = MOCK_USERS.filter((u) => u.tenantId === tenant.id);
                const sub = MOCK_SUBSCRIPTIONS.find((s) => s.tenantId === tenant.id);
                return (
                  <div
                    key={tenant.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-border/40 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="text-[13px] font-medium">{tenant.name}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {props.length} sede(s) · {users.length} usuario(s)
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${
                          sub?.status === "active"
                            ? "bg-green-500/15 text-green-600"
                            : sub?.status === "past_due"
                            ? "bg-amber-500/15 text-amber-600"
                            : "bg-gray-500/15 text-gray-500"
                        }`}
                      >
                        {sub?.status === "active"
                          ? "Activa"
                          : sub?.status === "past_due"
                          ? "Pago pendiente"
                          : "Cancelada"}
                      </span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        Plan {tenant.plan.charAt(0).toUpperCase() + tenant.plan.slice(1)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </ScrollArea>
    </SuperAdminLayout>
  );
};

export default SADashboard;
