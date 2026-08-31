import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { useTickets } from "@/contexts/TicketContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TicketPriority, TICKET_PRIORITY_LABELS, TICKET_STATUS_LABELS } from "@/lib/types/auth";
import { LifeBuoy, Plus, AlertCircle } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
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

const Tickets = () => {
  const { session } = useAuth();
  const { tickets, createTicket } = useTickets();
  const [openNewTicket, setOpenNewTicket] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("low");

  // Filter only tickets for current tenant/property combo
  const myTickets = tickets.filter(t => t.tenantId === session?.tenant.id);

  const handleCreateTicket = () => {
    if (!title || !description) {
      toast.error("Por favor completa el título y la descripción del ticket.");
      return;
    }

    createTicket({
      title,
      description,
      priority,
    });

    const developerPhone = "573201234567"; // Simulated developer phone in Colombia
    const encodedText = encodeURIComponent(
      `🚨 *Nuevo Ticket de Soporte*\n\n` +
      `*Prioridad:* ${TICKET_PRIORITY_LABELS[priority]}\n` +
      `*Hotel:* ${session?.tenant.name}\n` +
      `*Asunto:* ${title}\n` +
      `*Descripción:* ${description}`
    );
    
    // Open Whatsapp integration automatically
    window.open(`https://api.whatsapp.com/send?phone=${developerPhone}&text=${encodedText}`, '_blank');

    toast.success("Ticket de soporte levantado", {
      description: "Tu navegador ha abierto WhatsApp para notificar directamente a nuestros ingenieros."
    });

    setTitle("");
    setDescription("");
    setPriority("low");
    setOpenNewTicket(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl mx-auto pb-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Soporte y Ayuda</h1>
            <p className="text-muted-foreground text-[13px] mt-0.5">Tickets de error y solicitudes de sistema</p>
          </div>
          <Button onClick={() => setOpenNewTicket(true)} className="gap-2 h-9">
            <Plus className="h-4 w-4" />
            Nuevo Ticket
          </Button>
        </div>

        <GlassCard className="p-0 overflow-hidden">
          <div className="p-4 border-b border-border/40 flex items-center gap-2 bg-muted/20">
            <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
              <LifeBuoy className="h-4 w-4 text-primary" />
            </div>
            <h3 className="text-[14px] font-semibold">Mis Tickets Abiertos</h3>
          </div>
          
          <div className="divide-y divide-border/40">
            {myTickets.length === 0 ? (
              <EmptyState
                icon={LifeBuoy}
                title="Sin tickets abiertos"
                description="Estás al día. Si encuentras un problema o tienes una duda, crea un nuevo ticket y nuestro equipo lo atenderá."
                action={
                  <button
                    onClick={() => setOpenNewTicket(true)}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-[13px] font-medium hover:bg-primary/90 transition-colors"
                  >
                    <Plus className="h-4 w-4" /> Crear primer ticket
                  </button>
                }
              />
            ) : (
              myTickets.map(ticket => (
                <div key={ticket.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted/10 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-[14px]">{ticket.title}</h4>
                      <span className="text-[10px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded cursor-default">ID: {ticket.id}</span>
                    </div>
                    <p className="text-[13px] text-muted-foreground line-clamp-2 md:line-clamp-1">{ticket.description}</p>
                    <div className="text-[11px] text-muted-foreground pt-1">
                      Creado el {format(ticket.createdAt, "dd MMM yyyy, HH:mm", { locale: es })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
                    <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${statusColors[ticket.status]}`}>
                      {TICKET_STATUS_LABELS[ticket.status]}
                    </span>
                    <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${priorityColors[ticket.priority]}`}>
                      {ticket.priority === "critical" && "🚨 "}
                      {TICKET_PRIORITY_LABELS[ticket.priority]}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>

      <Dialog open={openNewTicket} onOpenChange={setOpenNewTicket}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Crear Ticket de Soporte</DialogTitle>
            <DialogDescription>
              Crea un ticket para solicitar ayuda o reportar un error a Soporte NessaStay.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="space-y-1.5">
              <Label>Prioridad</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as TicketPriority)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baja - Duda general</SelectItem>
                  <SelectItem value="medium">Media - Incidencia menor</SelectItem>
                  <SelectItem value="high">Alta - Función rota, negocio operable</SelectItem>
                  <SelectItem value="critical">Crítica - Caída del sistema / Alerta WhatsApp</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {priority === "critical" && (
              <div className="flex items-start gap-2 bg-red-500/10 text-red-600 dark:text-red-400 p-3 rounded-lg text-[12px]">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <p><strong>Alerta Inmediata:</strong> Al abrir un ticket en estado crítico, se generará una notificación prioritaria automática que llegará vía telefónica a nuestros técnicos de turno.</p>
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Asunto</Label>
              <Input 
                id="ticket-title-input"
                placeholder="Ej. Error al imprimir factura" 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
              />
            </div>
            
            <div className="space-y-1.5">
              <Label>Descripción detallada</Label>
              <textarea 
                id="ticket-desc-input"
                placeholder="Describe el paso anterior antes del error, qué es lo que sucede y qué esperabas ver..."
                className="flex min-h-[100px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenNewTicket(false)}>Cancelar</Button>
            <Button id="ticket-submit-btn" onClick={handleCreateTicket} className={priority === "critical" ? "bg-red-600 hover:bg-red-700 text-white" : ""}>
              Enviar Ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default Tickets;
