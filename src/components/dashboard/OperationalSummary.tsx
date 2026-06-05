import { GlassCard } from "@/components/GlassCard";
import { UserCheck, UserMinus, Sparkles } from "lucide-react";

export function OperationalSummary() {
  const operations = {
    arrivals: { expected: 15, completed: 8 },
    departures: { expected: 10, completed: 9 },
    housekeeping: {
      dirty: 10,
      clean: 15,
      inspecting: 5,
    },
  };

  const totalRooms =
    operations.housekeeping.dirty +
    operations.housekeeping.clean +
    operations.housekeeping.inspecting;

  const dirtyPerc = (operations.housekeeping.dirty / totalRooms) * 100;
  const cleanPerc = (operations.housekeeping.clean / totalRooms) * 100;
  const inspectPerc = (operations.housekeeping.inspecting / totalRooms) * 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      {/* Recepción */}
      <GlassCard>
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          Resumen Diario de Recepción
        </h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-background/40">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <UserCheck size={18} />
              </div>
              <div>
                <p className="text-sm font-medium">Llegadas (Check-ins)</p>
                <p className="text-xs text-muted-foreground">Completados vs Esperados</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-primary">
                {operations.arrivals.completed}
              </span>
              <span className="text-sm text-muted-foreground font-medium">
                /{operations.arrivals.expected}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-background/40">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-destructive/10 rounded-lg text-destructive">
                <UserMinus size={18} />
              </div>
              <div>
                <p className="text-sm font-medium">Salidas (Check-outs)</p>
                <p className="text-xs text-muted-foreground">Completados vs Esperados</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-lg font-bold text-destructive">
                {operations.departures.completed}
              </span>
              <span className="text-sm text-muted-foreground font-medium">
                /{operations.departures.expected}
              </span>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Housekeeping */}
      <GlassCard>
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          Estado de Habitaciones (Ama de Llaves)
        </h3>
        <div className="flex items-center gap-4 h-full pb-4 flex-col justify-center">
          <div className="w-full flex items-center justify-between text-xs font-medium text-muted-foreground mb-1">
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-success"></span> Limpias ({operations.housekeeping.clean})</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-warning"></span> Inspección ({operations.housekeeping.inspecting})</span>
            <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-destructive"></span> Sucias ({operations.housekeeping.dirty})</span>
          </div>
          
          <div className="w-full h-8 rounded-full overflow-hidden flex shadow-inner">
            <div 
              style={{ width: `${cleanPerc}%` }} 
              className="bg-success transition-all duration-500 hover:brightness-110 flex items-center justify-center text-[10px] font-bold text-white shadow-[inset_0_1px_3px_rgba(255,255,255,0.3)]"
            >
              {cleanPerc > 10 ? `${Math.round(cleanPerc)}%` : ''}
            </div>
            <div 
              style={{ width: `${inspectPerc}%` }} 
              className="bg-warning transition-all duration-500 hover:brightness-110 flex items-center justify-center text-[10px] font-bold text-white shadow-[inset_0_1px_3px_rgba(255,255,255,0.3)]"
            >
              {inspectPerc > 10 ? `${Math.round(inspectPerc)}%` : ''}
            </div>
            <div 
              style={{ width: `${dirtyPerc}%` }} 
              className="bg-destructive transition-all duration-500 hover:brightness-110 flex items-center justify-center text-[10px] font-bold text-white shadow-[inset_0_1px_3px_rgba(255,255,255,0.3)]"
            >
              {dirtyPerc > 10 ? `${Math.round(dirtyPerc)}%` : ''}
            </div>
          </div>
          
          <div className="w-full mt-4 flex items-center justify-center text-sm font-medium gap-2">
            <Sparkles className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">Progreso de limpieza diario</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
