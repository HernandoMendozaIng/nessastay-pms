
import { useState, useMemo, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, BedDouble, AlertCircle, FileText, CheckCircle2, Wrench, Brush, Plus, Clock, Check, LogIn } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useAuth } from "@/contexts/AuthContext";
import { getRoomsByProperty } from "@/services/tenants.service";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

// Dual Status Definition
type CleaningStatus = "limpia" | "sucia" | "revision";
type MaintenanceStatus = "operativa" | "averia" | "prevencion";

interface MappedRoomHK {
  id: string;
  number: string;
  type: string;
  floor: number;
  cleaningState: CleaningStatus;
  maintenanceState: MaintenanceStatus;
  notes: string;
}

interface GeneralMaintenanceTicket {
  id: string;
  title: string;
  area: string;
  priority: "Baja" | "Media" | "Alta" | "Crítica";
  status: "Pendiente" | "Resuelto";
  createdAt: Date;
}

const cleaningVisuals: Record<CleaningStatus, { className: string, label: string, icon: React.ReactNode }> = {
  limpia: { className: "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30", label: "Limpia & Lista", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  sucia: { className: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30", label: "Sucia (Para Aseo)", icon: <Sparkles className="h-3.5 w-3.5" /> },
  revision: { className: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30", label: "Revisión Supervisora", icon: <FileText className="h-3.5 w-3.5" /> }
};

const maintenanceVisuals: Record<MaintenanceStatus, { className: string, label: string, icon: React.ReactNode }> = {
  operativa: { className: "bg-green-500/15 text-green-700 dark:text-green-400 border-green-500/30", label: "Operativa (OK)", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  averia: { className: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30", label: "Avería Crítica (OOT)", icon: <AlertCircle className="h-3.5 w-3.5" /> },
  prevencion: { className: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30", label: "Mant. Preventivo", icon: <Wrench className="h-3.5 w-3.5" /> }
};

const priorityColors = {
  "Baja": "bg-blue-500/15 text-blue-600",
  "Media": "bg-amber-500/15 text-amber-600",
  "Alta": "bg-orange-500/15 text-orange-600",
  "Crítica": "bg-red-500/15 text-red-600",
};

const Housekeeping = () => {
  const { session } = useAuth();
  
  const propertyRooms = useMemo(() => {
    return getRoomsByProperty(session?.property.id || "");
  }, [session]);
  
  const [hkRooms, setHkRooms] = useState<MappedRoomHK[]>(
    propertyRooms.map((r, i) => ({
      id: r.id,
      number: r.number,
      type: r.type,
      floor: r.floor,
      cleaningState: i % 3 === 0 ? "sucia" : (i % 8 === 0 ? "revision" : "limpia"),
      maintenanceState: i % 7 === 0 ? "averia" : (i % 12 === 0 ? "prevencion" : "operativa"),
      notes: ""
    }))
  );

  const [generalTickets, setGeneralTickets] = useState<GeneralMaintenanceTicket[]>([
    { id: "MT-101", title: "Filtro de piscina obstruido", area: "Piscina Principal", priority: "Alta", status: "Pendiente", createdAt: new Date(Date.now() - 3600000) },
    { id: "MT-102", title: "Lámpara fundida en entrada", area: "Lobby Frontal", priority: "Baja", status: "Pendiente", createdAt: new Date(Date.now() - 86400000) },
  ]);

  // QA Profile Gate Logic
  const [subProfile, setSubProfile] = useState<"limpieza" | "mantenimiento" | null>(null);

  // Room Edit State
  const [selectedRoom, setSelectedRoom] = useState<MappedRoomHK | null>(null);
  const [tempCleaning, setTempCleaning] = useState<CleaningStatus>("limpia");
  const [tempMaint, setTempMaint] = useState<MaintenanceStatus>("operativa");
  const [tempNotes, setTempNotes] = useState("");
  const [showConfirmSave, setShowConfirmSave] = useState(false);

  // New General Ticket State
  const [openNewTicket, setOpenNewTicket] = useState(false);
  const [tTitle, setTTitle] = useState("");
  const [tArea, setTArea] = useState("");
  const [tPriority, setTPriority] = useState<"Baja"|"Media"|"Alta"|"Crítica">("Media");

  useEffect(() => {
    if (subProfile) {
      console.log(`✅ [QA TEST 3] Housekeeping Sub-Rol Selector: Activado modo aisaldo -> [${subProfile.toUpperCase()}]`);
    }
  }, [subProfile]);

  const handleOpenRoom = (room: MappedRoomHK) => {
    setSelectedRoom(room);
    setTempCleaning(room.cleaningState);
    setTempMaint(room.maintenanceState);
    setTempNotes(room.notes);
  };

  const handleSaveHousekeeping = () => {
    if (!selectedRoom) return;
    setHkRooms(prev => prev.map(r => 
      r.id === selectedRoom.id 
        ? { 
            ...r, 
            cleaningState: subProfile === "limpieza" ? tempCleaning : r.cleaningState,
            maintenanceState: subProfile === "mantenimiento" ? tempMaint : r.maintenanceState,
            notes: tempNotes 
          } 
        : r
    ));
    toast.success(`Novedad en Habitación ${selectedRoom.number} Actualizada`);
    setSelectedRoom(null);
    setShowConfirmSave(false);
  };

  const handleCreateGeneralTicket = () => {
    if(!tTitle || !tArea) {
      toast.error("Ingresa el área y el problema reportado");
      return;
    }
    const newId = `MT-${Math.floor(Math.random() * 900) + 100}`;
    setGeneralTickets(prev => [{
      id: newId, title: tTitle, area: tArea, priority: tPriority, status: "Pendiente", createdAt: new Date()
    }, ...prev]);
    toast.success("Orden de trabajo generada correctamente");
    setOpenNewTicket(false);
    setTTitle(""); setTArea(""); setTPriority("Media");
  };

  const handleResolveTicket = (id: string) => {
    setGeneralTickets(prev => prev.map(t => t.id === id ? { ...t, status: "Resuelto" } : t));
    toast.success("Ticket general cerrado.");
  };

  // KPIs Aislados 100% operativos
  const cleaningKPIs = {
    completadas: hkRooms.filter(r => r.cleaningState === "limpia").length,
    pendientes: hkRooms.filter(r => r.cleaningState === "sucia").length,
    inspeccion: hkRooms.filter(r => r.cleaningState === "revision").length,
  };

  const maintKPIs = {
    completadas_habs: hkRooms.filter(r => r.maintenanceState === "operativa").length,
    pendientes_habs: hkRooms.filter(r => r.maintenanceState !== "operativa").length,
    tickets_generales: generalTickets.filter(t => t.status === "Pendiente").length
  };

  if (!subProfile) {
    return (
      <DashboardLayout>
        <div className="h-full flex items-center justify-center p-4">
          <GlassCard className="max-w-md w-full p-8 text-center animate-in fade-in zoom-in duration-300">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <LogIn className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold tracking-tight mb-2">Pórtico Operacional</h2>
            <p className="text-[13px] text-muted-foreground mb-8">Por seguridad física e higiene, selecciona tu especialidad para aislar tu módulo interactivo.</p>
            
            <div className="grid grid-cols-1 gap-4">
              <button 
                onClick={() => setSubProfile("limpieza")}
                className="flex items-center gap-4 p-4 rounded-xl border border-blue-500/30 hover:bg-blue-500/5 transition-colors group text-left"
              >
                <div className="h-12 w-12 bg-blue-500/10 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Brush className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-[15px] text-blue-700 dark:text-blue-400">Ama de Llaves</h3>
                  <p className="text-[12px] text-muted-foreground">Flujos de aseo, mucamas y lencería.</p>
                </div>
              </button>

              <button 
                onClick={() => setSubProfile("mantenimiento")}
                className="flex items-center gap-4 p-4 rounded-xl border border-amber-500/30 hover:bg-amber-500/5 transition-colors group text-left"
              >
                <div className="h-12 w-12 bg-amber-500/10 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Wrench className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-[15px] text-amber-700 dark:text-amber-400">Personal Técnico</h3>
                  <p className="text-[12px] text-muted-foreground">Flujos de ingeniería y daños de equipos.</p>
                </div>
              </button>
            </div>
          </GlassCard>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <ScrollArea className="h-full pr-3 pb-8">
        <div className="space-y-6 max-w-7xl mx-auto">
          
          {/* Header Responsivo al Rol Seleccionado */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {subProfile === "limpieza" ? "Flujo: Ama de Llaves" : "Flujo: Técnicos e Ingeniería"}
              </h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">Módulo aislado — {subProfile === "limpieza" ? "Restringido a Limpieza" : "Restringido a Mantenimiento"}</p>
            </div>
            <Button variant="outline" size="sm" onClick={() => setSubProfile(null)} className="h-8 text-[11px]">
              Salir del Perfil
            </Button>
          </div>

          {/* KPIs Operativos Exclusivos según Sub-Rol (CERO Financiero) */}
          {subProfile === "limpieza" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-up">
              <GlassCard className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-muted-foreground text-[11px] uppercase font-bold tracking-wider">Limpias / Listas</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">{cleaningKPIs.completadas}</p>
              </GlassCard>
              <GlassCard className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-muted-foreground text-[11px] uppercase font-bold tracking-wider">Pendientes de Aseo</p>
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-1">{cleaningKPIs.pendientes}</p>
              </GlassCard>
              <GlassCard className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-muted-foreground text-[11px] uppercase font-bold tracking-wider">En Inspección Supervisor</p>
                <p className="text-3xl font-bold text-purple-600 dark:text-purple-400 mt-1">{cleaningKPIs.inspeccion}</p>
              </GlassCard>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-up">
              <GlassCard className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-muted-foreground text-[11px] uppercase font-bold tracking-wider">Habitaciones Operativas</p>
                <p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-1">{maintKPIs.completadas_habs}</p>
              </GlassCard>
              <GlassCard className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-muted-foreground text-[11px] uppercase font-bold tracking-wider">Hab. Fuera de Orden (OOT)</p>
                <p className="text-3xl font-bold text-amber-600 dark:text-amber-400 mt-1">{maintKPIs.pendientes_habs}</p>
              </GlassCard>
              <GlassCard className="p-4 flex flex-col justify-center items-center text-center">
                <p className="text-muted-foreground text-[11px] uppercase font-bold tracking-wider">Órdenes Abiertas Extra</p>
                <p className="text-3xl font-bold mt-1 text-primary">{maintKPIs.tickets_generales}</p>
              </GlassCard>
            </div>
          )}

          {/* CUERPOS AISLADOS */}
          <GlassCard className="p-5">
            {subProfile === "limpieza" && (
              <div className="animate-in fade-in">
                <h3 className="text-[14px] font-semibold flex items-center gap-2 mb-4 border-b border-border/50 pb-4">
                  <Brush className="h-4 w-4 text-blue-500" /> Parrilla de Habitaciones
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {hkRooms.map(room => {
                    const badgeStyle = cleaningVisuals[room.cleaningState];
                    const HasWrench = room.maintenanceState !== "operativa"; // Only as an indicator, not editable.
                    return (
                      <button 
                        key={room.id}
                        onClick={() => handleOpenRoom(room)}
                        className={`flex flex-col items-center justify-center p-4 rounded-xl border relative transition-all hover:scale-[1.02] active:scale-95 ${badgeStyle.className} ${HasWrench ? "border-dashed" : ""}`}
                      >
                        {HasWrench && (
                          <div className="absolute top-2 left-2 text-amber-600 animate-pulse" title="Técnicos Trabajando">
                            <Wrench className="h-3.5 w-3.5" />
                          </div>
                        )}
                        {room.notes && (
                          <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-60"></span>
                            <span className="relative inline-flex rounded-full h-full w-full bg-current opacity-90"></span>
                          </span>
                        )}
                        <BedDouble className="h-8 w-8 mb-2 opacity-80" />
                        <span className="text-[16px] font-bold tracking-tight mb-1">{room.number}</span>
                        <span className="text-[9px] font-semibold text-center leading-tight uppercase opacity-80 max-w-full truncate">
                          {badgeStyle.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {subProfile === "mantenimiento" && (
              <div className="animate-in fade-in flex flex-col gap-8">
                {/* Infraestructura Habitacional */}
                <div>
                   <h3 className="text-[14px] font-semibold flex items-center gap-2 mb-4 border-b border-border/50 pb-4">
                    <Wrench className="h-4 w-4 text-amber-500" /> Daños en Habitaciones
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {hkRooms.map(room => {
                      const badgeStyle = maintenanceVisuals[room.maintenanceState];
                      return (
                        <button 
                          key={`maint-${room.id}`}
                          onClick={() => handleOpenRoom(room)}
                          className={`flex flex-col items-center justify-center p-4 rounded-xl border relative transition-all hover:scale-[1.02] active:scale-95 ${badgeStyle.className}`}
                        >
                          {room.notes && (
                            <span className="absolute top-2 right-2 flex h-2.5 w-2.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-60"></span>
                              <span className="relative inline-flex rounded-full h-full w-full bg-current opacity-90"></span>
                            </span>
                          )}
                          <BedDouble className="h-8 w-8 mb-2 opacity-80" />
                          <span className="text-[16px] font-bold tracking-tight mb-1">{room.number}</span>
                          <span className="text-[9px] font-semibold text-center leading-tight uppercase opacity-80 max-w-full truncate">
                            {badgeStyle.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Zonas Comunes */}
                <div className="pt-4 border-t border-border/40">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-[14px] font-semibold flex items-center gap-2 text-muted-foreground"><AlertCircle className="h-4 w-4"/> Órdenes (Zonas Comunes)</h4>
                    <Button variant="secondary" size="sm" className="h-8 gap-1.5" onClick={() => setOpenNewTicket(true)}>
                      <Plus className="h-3.5 w-3.5" /> Reportar Falla General
                    </Button>
                  </div>
                  
                  {generalTickets.length === 0 ? (
                    <div className="border border-dashed rounded-xl opacity-50 bg-muted/20">
                      <EmptyState
                        icon={CheckCircle2}
                        title="Sin órdenes"
                        description="No hay alertas de mantenimiento extra-habitacionales reportadas en el momento."
                        variant="sm"
                        color="muted"
                      />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {generalTickets.map(ticket => (
                        <div key={ticket.id} className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-xl border border-border/40 transition-colors ${ticket.status === "Resuelto" ? "bg-muted/30 opacity-70" : "bg-card hover:bg-muted/10"}`}>
                          <div className="flex items-start gap-3">
                            <div className={cn("h-10 w-10 shrink-0 rounded-full flex items-center justify-center", ticket.status === "Resuelto" ? "bg-green-500/10 text-green-500" : priorityColors[ticket.priority])}>
                               {ticket.status === "Resuelto" ? <Check className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
                            </div>
                            <div>
                              <p className="text-[14px] font-semibold">{ticket.title}</p>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className="text-[11px] font-mono bg-muted px-1.5 py-0.5 rounded text-muted-foreground">{ticket.id}</span>
                                <span className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                                  <AlertCircle className="h-3 w-3" /> {ticket.area}
                                </span>
                                <span className="text-[10px] text-muted-foreground">· {format(ticket.createdAt, "dd MMM HH:mm", { locale: es })}</span>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3 w-full md:w-auto">
                            <span className={cn("text-[11px] font-medium px-2.5 py-1 rounded-full", priorityColors[ticket.priority])}>
                              Prioridad {ticket.priority}
                            </span>
                            {ticket.status === "Pendiente" && (
                              <Button size="sm" variant="outline" className="h-8 gap-1 ml-auto" onClick={() => handleResolveTicket(ticket.id)}>
                                <CheckCircle2 className="h-3.5 w-3.5" /> Resolver
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </GlassCard>
        </div>
      </ScrollArea>

      {/* Room Report Modal Aislando Sub Rol */}
      <Dialog open={!!selectedRoom} onOpenChange={(val) => !val && setSelectedRoom(null)}>
        <DialogContent className="sm:max-w-sm">
          {selectedRoom && (
            <>
              <DialogHeader>
                <DialogTitle>Habitación {selectedRoom.number}</DialogTitle>
                <DialogDescription>
                  {subProfile === "limpieza" 
                    ? "Control de tendidos y aseo." 
                    : "Reporte de daños e infraestructura."}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 py-3">
                {subProfile === "limpieza" ? (
                  <div className="space-y-1.5">
                    <span className="text-[12px] font-medium block">Estado del Aseo</span>
                    <Select value={tempCleaning} onValueChange={(v) => setTempCleaning(v as CleaningStatus)}>
                      <SelectTrigger className="h-10 text-[13px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="limpia">
                          <div className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-500" /> Limpia & Lista</div>
                        </SelectItem>
                        <SelectItem value="sucia">
                          <div className="flex items-center gap-2"><Sparkles className="h-3 w-3 text-red-500" /> Sucia (Para limpiar)</div>
                        </SelectItem>
                        <SelectItem value="revision">
                           <div className="flex items-center gap-2"><FileText className="h-3 w-3 text-purple-500" /> Requiere Revisión (Supervisora)</div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <span className="text-[12px] font-medium block">Estado Técnico (OOT)</span>
                    <Select value={tempMaint} onValueChange={(v) => setTempMaint(v as MaintenanceStatus)}>
                      <SelectTrigger className="h-10 text-[13px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="operativa">
                          <div className="flex items-center gap-2"><CheckCircle2 className="h-3 w-3 text-green-500" /> Operativa (Funciona OK)</div>
                        </SelectItem>
                        <SelectItem value="averia">
                          <div className="flex items-center gap-2"><AlertCircle className="h-3 w-3 text-red-500" /> Avería Crítica (Bloqueo)</div>
                        </SelectItem>
                        <SelectItem value="prevencion">
                           <div className="flex items-center gap-2"><Wrench className="h-3 w-3 text-amber-500" /> Preventivo</div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-1.5 pt-2">
                  <span className="text-[12px] font-medium block">Libro de Novedades Compartido</span>
                  <textarea 
                    className="flex min-h-[90px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-[12px] shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                    placeholder="Bitácora física de la habitación leída por ambas áreas..."
                    value={tempNotes}
                    onChange={(e) => setTempNotes(e.target.value)}
                  />
                </div>
              </div>
              
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedRoom(null)}>Cancelar</Button>
                <Button onClick={() => setShowConfirmSave(true)}>Guardar Cambios</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={showConfirmSave}
        onOpenChange={setShowConfirmSave}
        title="¿Confirmar actualización?"
        description={`Vas a modificar el estado actual de la habitación ${selectedRoom?.number}. Asegúrate de que los cambios reflejan la realidad física del cuarto.`}
        confirmLabel="Sí, actualizar estado"
        variant="info"
        onConfirm={handleSaveHousekeeping}
      />

      {/* General Ticket Form Modal (Toda la compañía puede reportar si usa el link, se abre acá si están en mant) */}
      <Dialog open={openNewTicket} onOpenChange={setOpenNewTicket}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Nueva Orden Mantenimiento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="space-y-1.5">
              <Label>Ubicación / Área</Label>
              <Input placeholder="Ej. Pasillo principal" value={tArea} onChange={(e) => setTArea(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Problema</Label>
              <Input placeholder="Describa el daño" value={tTitle} onChange={(e) => setTTitle(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Prioridad</Label>
              <Select value={tPriority} onValueChange={(v) => setTPriority(v as "Baja"|"Media"|"Alta"|"Crítica")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Baja">Baja</SelectItem>
                  <SelectItem value="Media">Media</SelectItem>
                  <SelectItem value="Alta">Alta</SelectItem>
                  <SelectItem value="Crítica">Crítica</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenNewTicket(false)}>Cancelar</Button>
            <Button onClick={handleCreateGeneralTicket}>Publicar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </DashboardLayout>
  );
};

export default Housekeeping;
