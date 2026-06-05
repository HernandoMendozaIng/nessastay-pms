import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { UtensilsCrossed } from "lucide-react";

const Kitchen = () => (
  <DashboardLayout>
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Cocina</h1>
        <p className="text-muted-foreground text-[13px] mt-0.5">Panel de comandas y control de desayunos</p>
      </div>
      <GlassCard>
        <div className="flex items-center gap-2 mb-4">
          <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
            <UtensilsCrossed className="h-4 w-4 text-primary" />
          </div>
          <h3 className="text-[14px] font-semibold">Comandas Activas</h3>
        </div>
        <div className="h-64 flex items-center justify-center text-muted-foreground text-[13px] rounded-xl bg-muted/30">
          Panel de pedidos y check-list de desayunos — próximamente
        </div>
      </GlassCard>
    </div>
  </DashboardLayout>
);

export default Kitchen;
