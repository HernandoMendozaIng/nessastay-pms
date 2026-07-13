// ============================================================
// NessaStay PMS — Super Admin: Global Tickets
// ============================================================

import { useState } from "react";
import { SuperAdminLayout } from "@/components/SuperAdminLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTickets } from "@/contexts/TicketContext";
import { MOCK_TENANTS, MOCK_PROPERTIES } from "@/services/tenants.service";
import { MOCK_USERS } from "@/services/users.service";
import { TICKET_PRIORITY_LABELS, TICKET_STATUS_LABELS, TicketStatus } from "@/lib/types/auth";
import { LifeBuoy, Download } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";

const priorityColors: Record<string, string> = {
  low: "bg-blue-500/15 text-blue-600",
  medium: "bg-amber-500/15 text-amber-600",
  high: "bg-orange-500/15 text-orange-600",
  critical: "bg-red-500/15 text-red-600",
};

const statusColors: Record<string, string> = {
  open: "bg-blue-500/15 text-blue-600",
  in_progress: "bg-amber-500/15 text-amber-600",
  resolved: "bg-green-500/15 text-green-600",
  closed: "bg-gray-500/15 text-gray-500",
};

const SATickets = () => {
  const { tickets, updateTicketStatus } = useTickets();
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const filteredTickets = tickets.filter((t) => {
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;
    
    // Automatización: ocultar cerrados/resueltos por defecto
    if (filterStatus === "all") {
      if (t.status === "closed" || t.status === "resolved") return false;
    } else {
      if (t.status !== filterStatus) return false;
    }
    
    return true;
  });

  const handleStatusChange = (ticketId: string, newStatus: TicketStatus) => {
    updateTicketStatus(ticketId, newStatus);
    toast.success("Estado del ticket actualizado");
  };

  const handleGenerateReport = () => {
    const closedTickets = tickets.filter(t => t.status === "closed" || t.status === "resolved");
    
    if (closedTickets.length === 0) {
      toast.warning("No hay tickets cerrados/resueltos para generar el reporte.");
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,ID,Titulo,Estado,Prioridad,Fecha\n";
    closedTickets.forEach(t => {
      csvContent += `${t.id},"${t.title}",${TICKET_STATUS_LABELS[t.status]},${TICKET_PRIORITY_LABELS[t.priority]},${format(t.updatedAt, "yyyy-MM-dd")}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `reporte_soporte_${format(new Date(), "yyyy-MM-dd")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Generando reporte...", {
      description: `Se han incluido ${closedTickets.length} tickets cerrados.`,
    });
  };

  return (
    <SuperAdminLayout>
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Tickets de Soporte</h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">
                Los tickets cerrados desaparecen automáticamente de esta vista rápida.
              </p>
            </div>
            <Button onClick={handleGenerateReport} variant="secondary" className="gap-2 text-[12px] h-9">
              <Download className="h-4 w-4" />
              Generar Informe Semanal
            </Button>
          </div>

          {/* Filters */}
          <div className="flex gap-3">
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger className="w-[180px] h-9 text-[13px]">
                <SelectValue placeholder="Prioridad" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las prioridades</SelectItem>
                <SelectItem value="low">Baja</SelectItem>
                <SelectItem value="medium">Media</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="critical">Crítica</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px] h-9 text-[13px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Filtro Rápido (Abiertos)</SelectItem>
                <SelectItem value="open">Abierto</SelectItem>
                <SelectItem value="in_progress">En Progreso</SelectItem>
                <SelectItem value="resolved">Resuelto</SelectItem>
                <SelectItem value="closed">Cerrado</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tickets */}
          <div className="space-y-3">
            {filteredTickets.map((ticket) => {
              const tenant = MOCK_TENANTS.find((t) => t.id === ticket.tenantId);
              const property = MOCK_PROPERTIES.find((p) => p.id === ticket.propertyId);
              const creator = MOCK_USERS.find((u) => u.id === ticket.createdBy);

              return (
                <GlassCard key={ticket.id}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {ticket.priority === "critical" && (
                          <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                          </span>
                        )}
                        <h3 className="text-[14px] font-semibold">{ticket.title}</h3>
                      </div>
                      <p className="text-[12px] text-muted-foreground mb-2">
                        {ticket.description}
                      </p>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                        <span>🏨 {tenant?.name} — {property?.name}</span>
                        <span>👤 {creator?.firstName} {creator?.lastName}</span>
                        <span>📅 {format(ticket.createdAt, "dd MMM yyyy HH:mm", { locale: es })}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex gap-2">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${priorityColors[ticket.priority]}`}>
                          {ticket.priority === "critical" && "🚨 "}
                          {TICKET_PRIORITY_LABELS[ticket.priority]}
                        </span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[ticket.status]}`}>
                          {TICKET_STATUS_LABELS[ticket.status]}
                        </span>
                      </div>
                      <Select
                        value={ticket.status}
                        onValueChange={(v) => handleStatusChange(ticket.id, v as TicketStatus)}
                      >
                        <SelectTrigger className="w-[140px] h-7 text-[11px]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="open">Abierto</SelectItem>
                          <SelectItem value="in_progress">En Progreso</SelectItem>
                          <SelectItem value="resolved">Resuelto</SelectItem>
                          <SelectItem value="closed">Cerrado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
            {filteredTickets.length === 0 && (
              <GlassCard>
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <LifeBuoy className="h-10 w-10 mb-3 opacity-20" />
                  <p className="text-[13px]">No hay tickets que coincidan con los filtros</p>
                </div>
              </GlassCard>
            )}
          </div>
        </div>
      </ScrollArea>
    </SuperAdminLayout>
  );
};

export default SATickets;
