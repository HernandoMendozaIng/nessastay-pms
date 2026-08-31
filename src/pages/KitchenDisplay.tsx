// ============================================================
// NessaStay PMS — Kitchen Display System (KDS)
// Flujo: Pedido → Preparando → Listo → Entregado
// ============================================================
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  KitchenTicket, KitchenTicketStatus,
  KITCHEN_STATUS_LABELS, KITCHEN_STATUS_COLORS,
} from "@/lib/types/pos";
import { MOCK_MENU } from "@/services/pos.service";
import {
  UtensilsCrossed, Clock, CheckCircle2, ArrowRight,
  ChefHat, Loader2, Package,
} from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

// ─── Mock initial kitchen tickets ────────────────────────────────────────────
const seedTickets = (): KitchenTicket[] => {
  const items = MOCK_MENU.filter(m => m.available).slice(0, 8);
  const now = new Date();
  return [
    {
      id: "KT-001",
      sessionName: "Mesa 3",
      items: [
        { name: items[0]?.name || "Agua Mineral", quantity: 2 },
        { name: items[2]?.name || "Ensalada César", quantity: 1 },
      ],
      status: "pending",
      createdAt: new Date(now.getTime() - 8 * 60000),
      updatedAt: new Date(now.getTime() - 8 * 60000),
    },
    {
      id: "KT-002",
      sessionName: "Hab. 201 (Huésped)",
      items: [
        { name: items[4]?.name || "Bandeja Paisa", quantity: 2, notes: "Sin picante" },
        { name: items[1]?.name || "Jugo de Naranja", quantity: 2 },
      ],
      status: "preparing",
      createdAt: new Date(now.getTime() - 14 * 60000),
      updatedAt: new Date(now.getTime() - 5 * 60000),
    },
    {
      id: "KT-003",
      sessionName: "Mesa 1",
      items: [
        { name: items[5]?.name || "Tiramisú", quantity: 3 },
      ],
      status: "ready",
      createdAt: new Date(now.getTime() - 22 * 60000),
      updatedAt: new Date(now.getTime() - 2 * 60000),
    },
    {
      id: "KT-004",
      sessionName: "Mesa 7",
      items: [
        { name: items[3]?.name || "Mojito", quantity: 4 },
        { name: items[6]?.name || "Club Sandwich", quantity: 2 },
      ],
      status: "delivered",
      createdAt: new Date(now.getTime() - 40 * 60000),
      updatedAt: new Date(now.getTime() - 30 * 60000),
    },
  ];
};

// ─── Utils ───────────────────────────────────────────────────────────────────
function elapsed(date: Date): string {
  const mins = Math.floor((Date.now() - date.getTime()) / 60000);
  if (mins < 1) return "ahora";
  if (mins === 1) return "1 min";
  return `${mins} min`;
}

const STATUS_ORDER: KitchenTicketStatus[] = ["pending", "preparing", "ready", "delivered"];
const STATUS_ICONS: Record<KitchenTicketStatus, React.ElementType> = {
  pending: Clock,
  preparing: Loader2,
  ready: CheckCircle2,
  delivered: Package,
};

const NEXT_STATUS: Record<KitchenTicketStatus, KitchenTicketStatus | null> = {
  pending: "preparing",
  preparing: "ready",
  ready: "delivered",
  delivered: null,
};

const NEXT_ACTION_LABEL: Record<KitchenTicketStatus, string> = {
  pending: "Iniciar Preparación",
  preparing: "Marcar Listo",
  ready: "Confirmar Entrega",
  delivered: "",
};

// ─── Component ───────────────────────────────────────────────────────────────
const KitchenDisplay = () => {
  const [tickets, setTickets] = useState<KitchenTicket[]>(seedTickets);
  const [now, setNow] = useState(new Date());
  const [pendingDeliverId, setPendingDeliverId] = useState<string | null>(null);
  const [showBatchDeliverConfirm, setShowBatchDeliverConfirm] = useState(false);

  // Refresh elapsed times every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  const advanceStatus = (ticketId: string) => {
    const targetTicket = tickets.find(t => t.id === ticketId);
    if (!targetTicket) return;

    if (targetTicket.status === "ready") {
      setPendingDeliverId(ticketId);
      return;
    }

    executeAdvance(ticketId);
  };

  const executeAdvance = (ticketId: string) => {
    setTickets(prev =>
      prev.map(t => {
        if (t.id !== ticketId) return t;
        const next = NEXT_STATUS[t.status];
        if (!next) return t;
        const label = KITCHEN_STATUS_LABELS[next];
        toast.success(`Pedido ${t.sessionName} → ${label}`, {
          description: `${t.items.length} ítem(s) actualizados`,
        });
        return { ...t, status: next, updatedAt: new Date() };
      })
    );
  };

  // Batch: avanza todos los tickets de un estado al siguiente
  const advanceAll = (fromStatus: KitchenTicketStatus) => {
    const toStatus = NEXT_STATUS[fromStatus];
    if (!toStatus) return;
    const affected = tickets.filter(t => t.status === fromStatus);
    if (affected.length === 0) return;
    setTickets(prev =>
      prev.map(t => {
        if (t.status !== fromStatus) return t;
        return { ...t, status: toStatus, updatedAt: new Date() };
      })
    );
    const label = KITCHEN_STATUS_LABELS[toStatus];
    toast.success(`${affected.length} pedido(s) movidos a "${label}"`, {
      description: "Operación en lote completada.",
    });
    console.log(`✅ [QA TEST KDS-BATCH] advanceAll ${fromStatus} -> ${toStatus}: ${affected.length} tickets`);
  };

  // Batch entrega: mueve todos los "ready" a "delivered"
  const executeBatchDeliver = () => {
    advanceAll("ready");
    setShowBatchDeliverConfirm(false);
  };

  const columns = STATUS_ORDER.map(status => ({
    status,
    tickets: tickets.filter(t => t.status === status),
  }));

  const columnConfig: Record<KitchenTicketStatus, { label: string; color: string; icon: React.ElementType }> = {
    pending: { label: "Pendiente", color: "text-amber-600 dark:text-amber-400", icon: Clock },
    preparing: { label: "Preparando", color: "text-blue-600 dark:text-blue-400", icon: ChefHat },
    ready: { label: "Listo para Servir", color: "text-green-600 dark:text-green-400", icon: CheckCircle2 },
    delivered: { label: "Entregado", color: "text-muted-foreground", icon: Package },
  };

  const activeCount = tickets.filter(t => t.status !== "delivered").length;

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <UtensilsCrossed className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Pantalla de Cocina (KDS)</h1>
              <p className="text-[12px] text-muted-foreground mt-0.5">
                {activeCount} pedido{activeCount !== 1 ? "s" : ""} activo{activeCount !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[12px] text-muted-foreground bg-muted/40 px-3 py-1.5 rounded-full">
            <Clock className="h-3.5 w-3.5" />
            Actualizado: {now.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>

        {/* Kanban Board */}
        <div className="flex-1 overflow-hidden">
          <div className="h-full grid grid-cols-2 xl:grid-cols-4 gap-4">
            {columns.map(({ status, tickets: colTickets }) => {
              const cfg = columnConfig[status];
              const Icon = cfg.icon;
              return (
                <div key={status} className="flex flex-col gap-3 min-h-0">
                  {/* Column Header */}
                  <div className="flex items-center gap-2 shrink-0 px-1">
                    <Icon className={`h-4 w-4 ${cfg.color}`} />
                    <span className={`text-[13px] font-semibold ${cfg.color}`}>
                      {cfg.label}
                    </span>
                    <span className="ml-auto text-[11px] font-medium bg-muted/60 text-muted-foreground px-2 py-0.5 rounded-full">
                      {colTickets.length}
                    </span>
                    {/* Batch actions */}
                    {status === "pending" && colTickets.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 text-[10px] px-2 ml-1 border-blue-500/40 text-blue-600 dark:text-blue-400 hover:bg-blue-500/10"
                        onClick={() => advanceAll("pending")}
                      >
                        Preparar Todo
                      </Button>
                    )}
                    {status === "ready" && colTickets.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-6 text-[10px] px-2 ml-1 border-green-500/40 text-green-600 dark:text-green-400 hover:bg-green-500/10"
                        onClick={() => setShowBatchDeliverConfirm(true)}
                      >
                        Entregar Todo
                      </Button>
                    )}
                  </div>

                  {/* Tickets */}
                  <ScrollArea className="flex-1 pr-1">
                    <div className="space-y-3 pb-2">
                      {colTickets.length === 0 && (
                        <div className="py-4 opacity-50">
                          <EmptyState
                            icon={Package}
                            title="Sin pedidos"
                            variant="sm"
                            color="muted"
                          />
                        </div>
                      )}
                      {colTickets.map(ticket => {
                        const nextStatus = NEXT_STATUS[ticket.status];
                        const NextIcon = nextStatus ? STATUS_ICONS[nextStatus] : null;
                        const isOld = (Date.now() - ticket.createdAt.getTime()) > 15 * 60000
                          && ticket.status === "pending";

                        return (
                          <GlassCard
                            key={ticket.id}
                            className={`p-0 overflow-hidden border transition-all duration-300 ${
                              isOld ? "border-destructive/40 shadow-[0_0_0_1px_hsl(var(--destructive)/0.2)]" : ""
                            }`}
                          >
                            {/* Ticket Header */}
                            <div className={`flex items-center justify-between px-3 py-2 border-b border-border/30 ${KITCHEN_STATUS_COLORS[ticket.status]}`}>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-mono font-bold opacity-70">{ticket.id}</span>
                                <span className="text-[11px]">·</span>
                                <span className="text-[13px] font-semibold">{ticket.sessionName}</span>
                              </div>
                              <span className={`text-[10px] font-medium flex items-center gap-1 ${isOld ? "text-destructive font-bold" : ""}`}>
                                <Clock className="h-3 w-3" />
                                {elapsed(ticket.createdAt)}
                              </span>
                            </div>

                            {/* Items */}
                            <div className="px-3 py-2.5 space-y-1.5">
                              {ticket.items.map((item, i) => (
                                <div key={i} className="flex items-start gap-2">
                                  <span className="text-[13px] font-bold text-primary w-5 shrink-0 text-center">
                                    {item.quantity}×
                                  </span>
                                  <div>
                                    <p className="text-[13px] font-medium leading-none">{item.name}</p>
                                    {item.notes && (
                                      <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5 italic">
                                        ⚠ {item.notes}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>

                            {/* Action */}
                            {nextStatus && (
                              <div className="px-3 pb-3">
                                <Button
                                  size="sm"
                                  variant={ticket.status === "pending" ? "default" : ticket.status === "preparing" ? "secondary" : "outline"}
                                  className="w-full h-8 text-[12px] gap-1.5"
                                  onClick={() => advanceStatus(ticket.id)}
                                >
                                  {NextIcon && <NextIcon className="h-3.5 w-3.5" />}
                                  {NEXT_ACTION_LABEL[ticket.status]}
                                  <ArrowRight className="h-3.5 w-3.5 ml-auto" />
                                </Button>
                              </div>
                            )}
                          </GlassCard>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      
      <ConfirmDialog
        open={!!pendingDeliverId}
        onOpenChange={(open) => { if(!open) setPendingDeliverId(null); }}
        title="¿Confirmar Entrega?"
        description="Esta acción marcará el pedido como entregado y desaparecerá de la vista principal."
        confirmLabel="Sí, marcar entregado"
        variant="success"
        onConfirm={() => {
          if (pendingDeliverId) {
            executeAdvance(pendingDeliverId);
            setPendingDeliverId(null);
          }
        }}
      />
      
      <ConfirmDialog
        open={showBatchDeliverConfirm}
        onOpenChange={setShowBatchDeliverConfirm}
        title="¿Entregar todos los pedidos listos?"
        description={`Se marcarán como entregados ${tickets.filter(t => t.status === "ready").length} pedido(s) de la columna "Listo para Servir". Esta acción no se puede deshacer.`}
        confirmLabel="Sí, entregar todos"
        variant="success"
        onConfirm={executeBatchDeliver}
      />
    </DashboardLayout>
  );
};

export default KitchenDisplay;
