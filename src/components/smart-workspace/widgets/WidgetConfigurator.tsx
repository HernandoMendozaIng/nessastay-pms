// ============================================================
// NessaStay PMS — Widget Configurator
// ============================================================
import { useSmartWorkspace } from "@/contexts/SmartWorkspaceContext";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Eye, EyeOff, GripVertical } from "lucide-react";
import { DashboardWidgetConfig } from "@/lib/types/workspace";

// We map widget IDs to their display names for the configurator
const WIDGET_NAMES: Record<string, string> = {
  "occupancy": "Ocupación y Revenue (KPIs)",
  "arrivals": "Llegadas del Día",
  "departures": "Salidas del Día",
  "tasks": "Tareas Pendientes",
};

export function WidgetConfigurator() {
  const { state, updateDashboard } = useSmartWorkspace();
  const widgets = state.dashboard;

  const toggleWidget = (id: string, visible: boolean) => {
    updateDashboard(
      widgets.map(w => w.id === id ? { ...w, visible } : w)
    );
  };

  // Move widget up/down (simple implementation)
  const moveWidget = (index: number, direction: -1 | 1) => {
    if (index + direction < 0 || index + direction >= widgets.length) return;
    
    const newWidgets = [...widgets];
    const temp = newWidgets[index];
    newWidgets[index] = newWidgets[index + direction];
    newWidgets[index + direction] = temp;
    
    // Update orders
    newWidgets.forEach((w, i) => w.order = i);
    updateDashboard(newWidgets);
  };

  return (
    <div className="space-y-6">
      
      <div className="bg-primary/5 rounded-xl p-4 border border-primary/20">
        <h4 className="text-[13px] font-semibold text-primary mb-1">Personalización de Dashboard</h4>
        <p className="text-[12px] text-muted-foreground">
          Oculta los módulos que no utilices y cambia su orden para adaptar el sistema a tu flujo de trabajo diario.
        </p>
      </div>

      <div className="space-y-2">
        {widgets.map((widget, idx) => (
          <div 
            key={widget.id}
            className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${widget.visible ? 'bg-card border-border' : 'bg-muted/30 border-dashed border-border/50 opacity-60'}`}
          >
            <div className="flex items-center gap-3">
              <div className="flex flex-col gap-1">
                <button 
                  onClick={() => moveWidget(idx, -1)}
                  disabled={idx === 0}
                  className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                >
                  <GripVertical className="h-3 w-3" />
                </button>
              </div>
              <div className={`h-8 w-8 rounded-md flex items-center justify-center ${widget.visible ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                {widget.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </div>
              <span className={`text-[13px] font-medium ${!widget.visible && 'line-through text-muted-foreground'}`}>
                {WIDGET_NAMES[widget.id] || widget.id}
              </span>
            </div>
            
            <Switch 
              checked={widget.visible} 
              onCheckedChange={(c) => toggleWidget(widget.id, c)} 
            />
          </div>
        ))}
      </div>

    </div>
  );
}
