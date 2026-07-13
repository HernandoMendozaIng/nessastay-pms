// ============================================================
// NessaStay PMS — Admin Dashboard (Tenant Level)
// ============================================================

import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_PROPERTIES, getSubscriptionByTenant } from "@/services/tenants.service";
import { MOCK_USERS } from "@/services/users.service";
import { ROLE_LABELS, PLAN_LABELS } from "@/lib/types/auth";
import { calculateSubscriptionCost, BILLING_CYCLE_LABELS } from "@/lib/services/pricing-engine";
import { Building2, Users, BedDouble, TrendingUp, Sparkles, UtensilsCrossed, CreditCard } from "lucide-react";

const AdminDashboard = () => {
  const { session } = useAuth();
  const tenantId = session?.tenant.id;

  const properties = MOCK_PROPERTIES.filter((p) => p.tenantId === tenantId);
  const users = MOCK_USERS.filter((u) => u.tenantId === tenantId && u.role !== "super_admin");
  const totalRooms = properties.reduce((acc, p) => acc + p.roomCount, 0);
  const subscription = getSubscriptionByTenant(tenantId || "");

  // Calculate pricing
  const pricing = calculateSubscriptionCost({
    totalRooms,
    totalBranches: properties.length,
    premiumSupport: subscription?.addons.premiumSupport || false,
    billingCycle: subscription?.billingCycle || "bimonthly",
  });

  // Mock metrics per department
  const departments = [
    { name: "Recepción", icon: BedDouble, occupancy: "78%", color: "text-blue-500", bg: "bg-blue-500/10", metric: "Ocupación promedio" },
    { name: "Housekeeping", icon: Sparkles, occupancy: "92%", color: "text-green-500", bg: "bg-green-500/10", metric: "Habitaciones listas" },
    { name: "Restaurante", icon: UtensilsCrossed, occupancy: "$2.4M", color: "text-amber-500", bg: "bg-amber-500/10", metric: "Ventas del mes" },
  ];

  return (
    <DashboardLayout>
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Panel Administrativo</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Métricas consolidadas de {session?.tenant.name}
            </p>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Sedes Activas</p>
                  <p className="text-2xl font-bold mt-1">{properties.length}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-purple-500" />
                </div>
              </div>
            </GlassCard>
            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Empleados</p>
                  <p className="text-2xl font-bold mt-1">{users.length}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
              </div>
            </GlassCard>
            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Habitaciones</p>
                  <p className="text-2xl font-bold mt-1">{totalRooms}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <BedDouble className="h-5 w-5 text-green-500" />
                </div>
              </div>
            </GlassCard>
            <GlassCard hover>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Rev. Mensual</p>
                  <p className="text-2xl font-bold mt-1">$12.5M</p>
                  <p className="text-[11px] text-green-500 font-medium">+8.2% vs mes anterior</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-amber-500" />
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Department Metrics */}
          <GlassCard>
            <h3 className="text-[14px] font-semibold mb-4">Rendimiento por Departamento</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {departments.map((dept) => (
                <div key={dept.name} className="p-4 rounded-xl border border-border/40 hover:bg-muted/20 transition-colors">
                  <div className="flex items-center gap-2 mb-3">
                    <div className={`h-8 w-8 rounded-xl ${dept.bg} flex items-center justify-center`}>
                      <dept.icon className={`h-4 w-4 ${dept.color}`} />
                    </div>
                    <h4 className="text-[13px] font-medium">{dept.name}</h4>
                  </div>
                  <p className="text-2xl font-bold">{dept.occupancy}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{dept.metric}</p>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Properties & Users Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <h3 className="text-[14px] font-semibold mb-3 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-primary" /> Sedes
              </h3>
              <div className="space-y-2">
                {properties.map((prop) => (
                  <div key={prop.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30">
                    <div>
                      <p className="text-[13px] font-medium">{prop.name}</p>
                      <p className="text-[11px] text-muted-foreground">{prop.city} · {prop.roomCount} hab.</p>
                    </div>
                    <span className="text-[10px] bg-green-500/15 text-green-600 px-2 py-0.5 rounded-full font-medium">Activa</span>
                  </div>
                ))}
              </div>
            </GlassCard>

            <GlassCard>
              <h3 className="text-[14px] font-semibold mb-3 flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" /> Equipo
              </h3>
              <div className="space-y-2">
                {users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30">
                    <div>
                      <p className="text-[13px] font-medium">{user.firstName} {user.lastName}</p>
                      <p className="text-[11px] text-muted-foreground">@{user.username}</p>
                    </div>
                    <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                      {ROLE_LABELS[user.role]}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>

          {/* Subscription Widget */}
          {subscription && (
            <GlassCard className="border-primary/20">
              <div className="flex items-center gap-2 mb-4">
                <CreditCard className="h-4 w-4 text-primary" />
                <h3 className="text-[14px] font-semibold">Mi Suscripción</h3>
                <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
                  {PLAN_LABELS[subscription.plan]}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 rounded-xl bg-muted/30 border border-border/30">
                  <p className="text-[10px] text-muted-foreground uppercase">Costo Mensual</p>
                  <p className="text-[20px] font-bold mt-1">${pricing.totalWithDiscount.toLocaleString("es-CO")}</p>
                  <p className="text-[10px] text-muted-foreground">COP/mes</p>
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-border/30">
                  <p className="text-[10px] text-muted-foreground uppercase">Ciclo</p>
                  <p className="text-[16px] font-bold mt-1">{BILLING_CYCLE_LABELS[subscription.billingCycle]}</p>
                  {pricing.discountPercent > 0 && (
                    <p className="text-[10px] text-green-600 font-medium">-{pricing.discountPercent * 100}% descuento</p>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-muted/30 border border-border/30">
                  <p className="text-[10px] text-muted-foreground uppercase">Desglose</p>
                  <div className="space-y-0.5 mt-1">
                    {pricing.breakdown.map((item, i) => (
                      <p key={i} className="text-[10px] text-muted-foreground">
                        {item.concept}: <span className="text-foreground font-medium">${item.subtotal.toLocaleString("es-CO")}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </GlassCard>
          )}
        </div>
      </ScrollArea>
    </DashboardLayout>
  );
};

export default AdminDashboard;
