import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { DashboardFilter, TimeFilter } from "@/components/dashboard/DashboardFilter";
import { KPICards } from "@/components/dashboard/KPICards";
import { OperationalSummary } from "@/components/dashboard/OperationalSummary";
import { DashboardCharts } from "@/components/dashboard/DashboardCharts";
import { ScrollArea } from "@/components/ui/scroll-area";

const Dashboard = () => {
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("hoy");

  return (
    <DashboardLayout>
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Centro de Mando</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Vista general y métricas operativas de NessaStay PMS
            </p>
          </div>
          
          <DashboardFilter value={timeFilter} onChange={setTimeFilter} />
        </div>

        {/* KPIs Reaccionan al filtro */}
        <KPICards timeFilter={timeFilter} />

        {/* Resumen Operativo: Llegadas, Salidas, Limpieza */}
        <OperationalSummary />

        {/* Gráficos Reaccionan al filtro */}
        <DashboardCharts timeFilter={timeFilter} />
      </div>
      </ScrollArea>
    </DashboardLayout>
  );
};

export default Dashboard;
