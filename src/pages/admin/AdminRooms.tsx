// ============================================================
// NessaStay PMS — Admin: Room Management + Upselling
// FASE 2 ITEM-1: EmptyState mejorado
// FASE 2 ITEM-2: ConfirmDialog en eliminación de habitaciones
// ============================================================

import { useState, useMemo, useEffect } from "react";
import { cn } from "@/lib/utils";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { getSubscriptionByTenant } from "@/services/tenants.service";
import { getRooms, updateRoomActive, createRoom } from "@/services/rooms.service";
import { HotelRoom, RoomType, ROOM_TYPE_LABELS_ADMIN, PLAN_LABELS } from "@/lib/types/auth";
import { EXTRA_ROOM_COST } from "@/lib/services/pricing-engine";
import { BedDouble, Plus, Trash2, Pencil, AlertTriangle, TrendingUp, Phone, Loader2 } from "lucide-react";
import { toast } from "sonner";

const AdminRooms = () => {
  const { session } = useAuth();
  const propertyId = session?.property.id || "";
  const tenantId = session?.tenant.id || "";
  const subscription = getSubscriptionByTenant(tenantId);
  const maxRooms = subscription?.maxRooms || 15;

  const [rooms, setRooms] = useState<HotelRoom[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchRooms = async () => {
      try {
        setIsLoading(true);
        const data = await getRooms(propertyId);
        if (mounted) setRooms(data);
      } catch (error) {
        if (mounted) toast.error("Error al cargar habitaciones");
      } finally {
        if (mounted) setIsLoading(false);
      }
    };
    if (propertyId) {
      fetchRooms();
    }
    return () => { mounted = false; };
  }, [propertyId]);

  const [showCreate, setShowCreate] = useState(false);
  const [showUpsell, setShowUpsell] = useState(false);
  const [editingRoom, setEditingRoom] = useState<HotelRoom | null>(null);
  // FASE 2: confirm delete state
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Form
  const [formNumber, setFormNumber] = useState("");
  const [formType, setFormType] = useState<RoomType>("double");
  const [formFloor, setFormFloor] = useState("1");

  const activeRooms = rooms.filter((r) => r.active).length;
  const roomsRemaining = maxRooms - activeRooms;
  const usagePercent = Math.min(100, Math.round((activeRooms / maxRooms) * 100));

  const floors = useMemo(() => {
    const set = new Set(rooms.map((r) => r.floor));
    return [...set].sort((a, b) => a - b);
  }, [rooms]);

  const resetForm = () => {
    setFormNumber("");
    setFormType("double");
    setFormFloor("1");
    setEditingRoom(null);
  };

  const handleCreateAttempt = () => {
    resetForm();
    if (activeRooms >= maxRooms) {
      setShowUpsell(true);
    } else {
      setShowCreate(true);
    }
  };

  const handleSave = () => {
    if (!formNumber.trim()) {
      toast.error("Ingresa el número de habitación"); return;
    }
    const floorNum = Number(formFloor);
    if (!floorNum || floorNum < 1) {
      toast.error("Ingresa un piso válido (mayor a 0)"); return;
    }

    // Check duplicate number
    const exists = rooms.some((r) => r.number === formNumber && r.id !== editingRoom?.id);
    if (exists) {
      toast.error(`La habitación ${formNumber} ya existe`); return;
    }

    if (editingRoom) {
      setRooms((prev) => prev.map((r) =>
        r.id === editingRoom.id ? { ...r, number: formNumber, type: formType, floor: floorNum } : r
      ));
      toast.success("Habitación actualizada");
    } else {
      if (activeRooms >= maxRooms) {
        setShowCreate(false);
        setShowUpsell(true);
        return;
      }
      const newRoom: HotelRoom = {
        id: `rm${Date.now()}`,
        propertyId,
        number: formNumber,
        type: formType,
        floor: floorNum,
        active: true,
      };
      setRooms((prev) => [...prev, newRoom]);
      toast.success(`Habitación ${formNumber} creada`);
    }
    setShowCreate(false);
    resetForm();
  };

  // FASE 2 ITEM-2: Confirm before delete
  const handleDeleteConfirmed = () => {
    if (!pendingDeleteId) return;
    setRooms((prev) => prev.filter((r) => r.id !== pendingDeleteId));
    toast.success("Habitación eliminada");
    setPendingDeleteId(null);
  };

  const handleToggle = (id: string) => {
    setRooms((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
  };

  const openEdit = (room: HotelRoom) => {
    setEditingRoom(room);
    setFormNumber(room.number);
    setFormType(room.type);
    setFormFloor(String(room.floor));
    setShowCreate(true);
  };

  const handleUpsellAccept = () => {
    toast.success("Solicitud de actualización de plan enviada", {
      description: "Un asesor comercial te contactará para finalizar el proceso.",
    });
    setShowUpsell(false);
  };

  return (
    <div className="h-full w-full">
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Gestión de Habitaciones</h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">
                Configura las habitaciones de {session?.property.name}
              </p>
            </div>
            <Button onClick={handleCreateAttempt} className="gap-2">
              <Plus className="h-4 w-4" /> Nueva Habitación
            </Button>
          </div>

          {/* Usage indicator */}
          <GlassCard>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BedDouble className="h-4 w-4 text-primary" />
                <span className="text-[13px] font-medium">
                  Uso del plan: {activeRooms}/{maxRooms} habitaciones
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                  usagePercent >= 90 ? "bg-red-500/15 text-red-600" :
                  usagePercent >= 70 ? "bg-amber-500/15 text-amber-600" :
                  "bg-green-500/15 text-green-600"
                }`}>
                  {roomsRemaining > 0 ? `${roomsRemaining} disponible(s)` : "Límite alcanzado"}
                </span>
              </div>
              <div className="text-[11px] text-muted-foreground hidden sm:block">
                Plan {PLAN_LABELS[subscription?.plan || "basic"]}
              </div>
            </div>
            {/* Progress bar */}
            <div className="h-2 w-full bg-secondary overflow-hidden rounded-full">
              <div 
                className={`h-full transition-all duration-500 ${
                  usagePercent >= 90 ? "bg-red-500" :
                  usagePercent >= 70 ? "bg-amber-500" :
                  "bg-primary"
                }`}
                style={{ width: `${Math.min(usagePercent, 100)}%` }}
              />
            </div>
          </GlassCard>

          {/* Room grid or Loading */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-12 text-muted-foreground animate-pulse">
              <Loader2 className="h-8 w-8 animate-spin mb-4 text-primary" />
              <p className="text-sm">Cargando habitaciones...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 animate-fade-in">
              {rooms.map((room) => (
                <GlassCard 
                  key={room.id} 
                  className={cn(
                    "p-4 transition-all duration-200 group relative border-l-4",
                    room.active ? "border-l-green-500" : "border-l-muted-foreground/30 opacity-70"
                  )}
                >
                  <div className="absolute top-3 right-3">
                    <Switch 
                      checked={room.active} 
                      onCheckedChange={() => handleToggle(room.id)} 
                      className="scale-75 origin-right"
                    />
                  </div>
                  <h3 className="font-bold text-lg">{room.number}</h3>
                  <p className="text-[12px] text-muted-foreground flex items-center gap-1.5 mt-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary/50" />
                    {ROOM_TYPE_LABELS_ADMIN[room.type]}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Piso {room.floor}</p>
                  <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEdit(room)}>
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => setPendingDeleteId(room.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}

          {/* FASE 2 ITEM-1: EmptyState mejorado */}
          {rooms.length === 0 && (
            <GlassCard>
              <EmptyState
                icon={BedDouble}
                title="Sin habitaciones configuradas"
                description="Añade la primera habitación para comenzar a gestionar la disponibilidad de tu propiedad."
                action={
                  <Button onClick={handleCreateAttempt} className="gap-2">
                    <Plus className="h-4 w-4" /> Nueva Habitación
                  </Button>
                }
              />
            </GlassCard>
          )}
        </div>
      </ScrollArea>

      {/* Create/Edit Dialog */}
      <Dialog open={showCreate} onOpenChange={(v) => { if (!v) { setShowCreate(false); resetForm(); } }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editingRoom ? "Editar Habitación" : "Nueva Habitación"}</DialogTitle>
            <DialogDescription>
              {editingRoom ? "Modifica los datos de la habitación" : `Quedan ${roomsRemaining} habitación(es) en tu plan actual`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="space-y-1.5">
              <Label className="text-[12px]">Número de Habitación *</Label>
              <Input value={formNumber} onChange={(e) => setFormNumber(e.target.value)} placeholder="Ej. 301, Presidencial 1" className="h-9" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[12px]">Tipo *</Label>
                <Select value={formType} onValueChange={(v) => setFormType(v as RoomType)}>
                  <SelectTrigger className="h-9"><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                  <SelectContent>
                    {(Object.entries(ROOM_TYPE_LABELS_ADMIN) as [RoomType, string][]).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[12px]">Piso *</Label>
                <Input type="number" value={formFloor} onChange={(e) => setFormFloor(e.target.value)} placeholder="Ej. 3" className="h-9" min="1" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreate(false); resetForm(); }}>Cancelar</Button>
            <Button onClick={handleSave}>{editingRoom ? "Guardar" : "Crear"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upselling Modal */}
      <Dialog open={showUpsell} onOpenChange={setShowUpsell}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Límite de habitaciones alcanzado
            </DialogTitle>
            <DialogDescription>
              Tu suscripción actual requiere una actualización
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
              <p className="text-[13px]">
                Tu plan <strong>{PLAN_LABELS[subscription?.plan || "basic"]}</strong> cubre hasta{" "}
                <strong>{maxRooms} habitaciones</strong>. Actualmente tienes{" "}
                <strong>{activeRooms}</strong> activas.
              </p>
              <p className="text-[13px] mt-2">
                Añadir más habitaciones actualizará tu suscripción con un costo adicional
                prorrateado de <strong>${EXTRA_ROOM_COST.toLocaleString("es-CO")} COP/mes</strong> por cada habitación extra.
              </p>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
              <TrendingUp className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-[12px] font-medium">Costo estimado por 1 hab. adicional:</p>
                <p className="text-[15px] font-bold text-primary">
                  +${EXTRA_ROOM_COST.toLocaleString("es-CO")} COP/mes
                </p>
              </div>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              className="gap-1.5 flex-1"
              onClick={() => {
                setShowUpsell(false);
                toast.info("Contacta al soporte para más información");
              }}
            >
              <Phone className="h-3.5 w-3.5" />
              Cancelar / Contactar Soporte
            </Button>
            <Button
              className="gap-1.5 flex-1"
              onClick={handleUpsellAccept}
            >
              <TrendingUp className="h-3.5 w-3.5" />
              Aceptar y Actualizar Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* FASE 2 ITEM-2: Confirm delete room dialog */}
      <ConfirmDialog
        open={!!pendingDeleteId}
        onOpenChange={(open) => { if (!open) setPendingDeleteId(null); }}
        title="Eliminar habitación"
        description="Esta acción eliminará la habitación permanentemente. Las reservas asociadas no se verán afectadas, pero ya no podrás asignar nuevas a esta habitación."
        confirmLabel="Sí, eliminar"
        variant="destructive"
        onConfirm={handleDeleteConfirmed}
      />
    </div>
  );
};

export default AdminRooms;
