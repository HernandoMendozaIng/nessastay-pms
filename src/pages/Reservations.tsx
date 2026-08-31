import { DashboardLayout } from "@/components/DashboardLayout";
import { ReservationCalendar } from "@/components/reservations/ReservationCalendar";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CalendarDays, Clock, CalendarX } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { MOCK_RESERVATIONS } from "@/services/reservations.service";
import { STATUS_COLORS, STATUS_LABELS } from "@/components/reservations/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";

const Reservations = () => {
  // Sort to show recent or pending first, just for display
  const recentReservations = [...MOCK_RESERVATIONS].sort((a, b) => b.checkIn.getTime() - a.checkIn.getTime());

  return (
    <DashboardLayout>
      <ScrollArea className="h-full pr-3 pb-8">
        <div className="space-y-6 max-w-[1600px]">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Reservas</h1>
            <p className="text-muted-foreground text-[13px] mt-0.5">Calendario de reservas y disponibilidad</p>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            <div className="xl:col-span-3">
              <ReservationCalendar />
            </div>
            
            <div className="xl:col-span-1">
              <GlassCard className="h-full flex flex-col">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Clock className="h-4 w-4 text-primary" />
                  </div>
                  <h3 className="text-[14px] font-semibold">Reservas Recientes</h3>
                </div>
                
                <ScrollArea className="flex-1 pr-3" style={{ maxHeight: "calc(100vh - 220px)", minHeight: "400px" }}>
                  <div className="space-y-3">
                    {recentReservations.length === 0 ? (
                      <EmptyState
                        icon={CalendarX}
                        title="Sin reservas"
                        description="No se encontraron reservas con los filtros actuales."
                        variant="default"
                        color="primary"
                      />
                    ) : (
                      recentReservations.map((res) => (
                        <div 
                          key={res.id}
                          className={cn(
                            "p-3 rounded-xl border flex flex-col gap-2 transition-all",
                            res.status === "canceled" && "opacity-60",
                            res.status === "confirmed" ? "bg-green-50/50 border-green-200/50 dark:bg-green-950/20 dark:border-green-900/30" :
                            res.status === "pending" ? "bg-yellow-50/50 border-yellow-200/50 dark:bg-yellow-950/20 dark:border-yellow-900/30" :
                            res.status === "checked-in" ? "bg-blue-50/50 border-blue-200/50 dark:bg-blue-950/20 dark:border-blue-900/30" :
                            "bg-muted/30 border-border/40"
                          )}
                        >
                          <div className="flex justify-between items-start">
                            <span className="text-[13px] font-semibold">{res.guestName}</span>
                            <span className={cn(
                              "inline-flex items-center ios-pill px-2.5 py-0.5 font-medium tracking-wide text-[10px]",
                              res.status === "confirmed" ? "bg-green-600 text-white dark:bg-green-500/20 dark:text-green-400" :
                              res.status === "pending" ? "bg-amber-500 text-white dark:bg-amber-500/20 dark:text-amber-400" :
                              res.status === "checked-in" ? "bg-blue-600 text-white dark:bg-blue-500/20 dark:text-blue-400" :
                              "bg-gray-500 text-white dark:bg-gray-500/20 dark:text-gray-400"
                            )}>
                              {STATUS_LABELS[res.status]}
                            </span>
                          </div>
                          
                          <div className="flex flex-col gap-0.5 text-[11px] opacity-80">
                            <span>Hab. {res.roomId.replace("r", "10")} · {res.adults} Ad, {res.children} Ni</span>
                            <span>{format(res.checkIn, "d MMM", { locale: es })} → {format(res.checkOut, "d MMM", { locale: es })}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </GlassCard>
            </div>
          </div>
        </div>
      </ScrollArea>
    </DashboardLayout>
  );
};

export default Reservations;
