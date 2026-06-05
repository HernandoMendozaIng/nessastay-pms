import { useState, useEffect } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GlassBadge } from "@/components/GlassCard";
import { cn } from "@/lib/utils";
import { Reservation, Room, MealPlan, STATUS_COLORS, STATUS_LABELS, ROOM_TYPE_LABELS, COUNTRIES, Payment, RoomCharge } from "./types";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Check, Pencil, Save, Trash2, User, MapPin, Car, PawPrint, Baby, Users, UtensilsCrossed, StickyNote, BedDouble, X, Coffee, Sun, Moon, Plus, CreditCard, Receipt, FileCode } from "lucide-react";
import { toast } from "sonner";

interface ReservationDetailSheetProps {
  reservation: Reservation | null;
  room: Room | null;
  rooms: Room[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (reservation: Reservation) => void;
  onDelete: (id: string) => void;
}

export function ReservationDetailSheet({
  reservation, room, rooms, open, onOpenChange, onUpdate, onDelete,
}: ReservationDetailSheetProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Reservation | null>(null);

  const [newCharge, setNewCharge] = useState({ concept: "", quantity: 1, unitPrice: 0 });
  const [newPayment, setNewPayment] = useState<{ amount: number; method: "cash" | "card" | "transfer"; isAbono: boolean }>({ amount: 0, method: "card", isAbono: true });

  useEffect(() => {
    if (reservation) { 
      setDraft({ ...reservation, totalCost: reservation.totalCost || 150000 }); 
      setEditing(false); 
    }
  }, [reservation]);

  if (!reservation || !draft || !room) return null;

  const handleSave = () => { onUpdate(draft); setEditing(false); toast.success("Reserva actualizada"); };
  const handleStatusChange = (status: Reservation["status"]) => {
    const updated = { ...draft, status }; setDraft(updated); onUpdate(updated);
    toast.success(`Estado cambiado a ${STATUS_LABELS[status]}`);
  };
  const handleDelete = () => { onDelete(reservation.id); onOpenChange(false); toast.success("Reserva eliminada"); };
  
  const updateDraft = (partial: Partial<Reservation>) => setDraft((d) => {
    if (!d) return d;
    const next = { ...d, ...partial };
    
    // Extensión de checkout
    if (partial.checkOut && d.checkOut && partial.checkOut.getTime() > d.checkOut.getTime()) {
      const msPerDay = 1000 * 60 * 60 * 24;
      const daysDiff = Math.ceil((partial.checkOut.getTime() - d.checkOut.getTime()) / msPerDay);
      console.log(`[Finanzas] Extensión detectada: +${daysDiff} días. Incrementando costo...`);
      next.totalCost = (next.totalCost || 150000) + (daysDiff * 150000);
      toast.info(`Estadía extendida por ${daysDiff} días. Costo actualizado a ${next.totalCost} COP.`);
    }

    return next;
  });

  const updateMeal = (key: keyof MealPlan, val: boolean) => setDraft((d) => d ? { ...d, meals: { ...d.meals, [key]: val } } : d);

  const handleGenerateDIAN = () => {
    console.log("[Módulo DIAN] - Generando XML Factura Electrónica de Venta...");
    const baseCost = draft.totalCost || 150000;
    const extrasCost = (draft.roomCharges || []).reduce((acc, c) => acc + (c.quantity * c.unitPrice), 0);
    const xmlMock = {
      FacturaElectronica: {
        Encabezado: { Emisor: { NIT: "901234567-8" }, Adquiriente: { Documento: draft.guestName } },
        Detalle: [
          { Item: "Alojamiento", Valor: baseCost },
          ...(draft.roomCharges || []).map(c => ({ Item: c.concept, Valor: c.quantity * c.unitPrice }))
        ],
        Totales: {
          Subtotal: baseCost + extrasCost,
          IVA: Math.round((baseCost + extrasCost) * 0.19)
        }
      }
    };
    console.log(JSON.stringify(xmlMock, null, 2));
    toast.success("XML DIAN generado exitosamente en consola");
  };

  const handleAddCharge = () => {
    if (!newCharge.concept || !newCharge.quantity || !newCharge.unitPrice) return;
    const charge: RoomCharge = { id: Math.random().toString(), date: new Date(), ...newCharge };
    setDraft((d) => {
        if (!d) return d;
        return { ...d, roomCharges: [...(d.roomCharges || []), charge] };
    });
    setNewCharge({ concept: "", quantity: 1, unitPrice: 0 });
    console.log("[POS Interno] - Cargo añadido:", charge);
  };

  const handleAddPayment = () => {
    if (!newPayment.amount) return;
    const payment: Payment = { 
      id: Math.random().toString(), 
      date: new Date(), 
      amount: newPayment.amount, 
      method: newPayment.method 
    };
    setDraft((d) => {
        if (!d) return d;
        return { ...d, payments: [...(d.payments || []), payment] };
    });
    setNewPayment({ amount: 0, method: "card", isAbono: true });
    console.log(`[Finanzas] - ${newPayment.isAbono ? "Abono" : "Pago total"} registrado:`, payment);
  };

  const statusColor = STATUS_COLORS[draft.status].split(" ")[0];
  const draftRoom = rooms.find((r) => r.id === draft.roomId) || room;
  const hasMeals = draft.meals.breakfast || draft.meals.lunch || draft.meals.dinner;

  const totalCharges = (draft.roomCharges || []).reduce((acc, c) => acc + (c.quantity * c.unitPrice), 0);
  const totalPaid = (draft.payments || []).reduce((acc, p) => acc + p.amount, 0);
  const grandTotal = (draft.totalCost || 150000) + totalCharges;
  const pendingBalance = grandTotal - totalPaid;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="px-5 pt-5 pb-3 shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg">{editing ? "Editar Reserva" : "Detalle de Reserva"}</SheetTitle>
            <div className="flex gap-1.5">
              {!editing ? (
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditing(true)}><Pencil className="h-4 w-4" /></Button>
              ) : (
                <>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setDraft({ ...reservation }); setEditing(false); }}><X className="h-4 w-4" /></Button>
                  <Button variant="default" size="icon" className="h-8 w-8" onClick={handleSave}><Save className="h-4 w-4" /></Button>
                </>
              )}
            </div>
          </div>
        </SheetHeader>

        <Tabs defaultValue="general" className="flex flex-col flex-1 overflow-hidden">
          <div className="px-5 pt-2 shrink-0">
            <TabsList className="w-full grid grid-cols-3 mb-2 ios-pill">
              <TabsTrigger value="general" className="text-[12px] h-7">General</TabsTrigger>
              <TabsTrigger value="cargos" className="text-[12px] h-7">POS / Extras</TabsTrigger>
              <TabsTrigger value="pagos" className="text-[12px] h-7">Pagos / DIAN</TabsTrigger>
            </TabsList>
          </div>
          
          <ScrollArea className="flex-1 px-5">
            {/* TAB: GENERAL */}
            <TabsContent value="general" className="space-y-5 pb-6 mt-0">
              <div className="flex items-center gap-2 flex-wrap">
                <div className={cn("h-3 w-3 rounded-full", statusColor)} />
                {!editing ? (
                  <GlassBadge className="text-[12px] font-medium">{STATUS_LABELS[draft.status]}</GlassBadge>
                ) : (
                  <Select value={draft.status} onValueChange={(v) => updateDraft({ status: v as Reservation["status"] })}>
                    <SelectTrigger className="h-7 w-[130px] text-[12px] ios-rounded"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {(Object.entries(STATUS_LABELS) as [Reservation["status"], string][]).map(([k, v]) => (
                        <SelectItem key={k} value={k}>{v}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                <GlassBadge className="text-[12px]">Hab. {draftRoom.name} · {ROOM_TYPE_LABELS[draftRoom.type]}</GlassBadge>
              </div>

              {!editing && (
                <div className="flex gap-2 flex-wrap">
                  {(["pending", "confirmed", "checked-in", "checked-out"] as const).filter((s) => s !== draft.status).map((s) => (
                    <Button key={s} variant="outline" size="sm" className="h-7 text-[11px] ios-pill gap-1.5" onClick={() => handleStatusChange(s)}>
                      <div className={cn("h-2 w-2 rounded-full", STATUS_COLORS[s].split(" ")[0])} /> {STATUS_LABELS[s]}
                    </Button>
                  ))}
                </div>
              )}

              <Separator />

              <DetailSection icon={User} label="Huésped">
                {editing ? <Input value={draft.guestName} onChange={(e) => updateDraft({ guestName: e.target.value })} className="h-8 text-[13px]" />
                  : <p className="text-[14px] font-medium">{draft.guestName}</p>}
              </DetailSection>

              <DetailSection icon={MapPin} label="País">
                {editing ? (
                  <Select value={draft.country || ""} onValueChange={(v) => updateDraft({ country: v })}>
                    <SelectTrigger className="h-8 text-[13px]"><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                    <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                ) : <p className="text-[14px]">{draft.country || "—"}</p>}
              </DetailSection>

              <Separator />

              {editing && (
                <DetailSection icon={BedDouble} label="Habitación">
                  <Select value={draft.roomId} onValueChange={(v) => updateDraft({ roomId: v })}>
                    <SelectTrigger className="h-8 text-[13px]"><SelectValue /></SelectTrigger>
                    <SelectContent>{rooms.map((r) => <SelectItem key={r.id} value={r.id}>Hab. {r.name} ({ROOM_TYPE_LABELS[r.type]})</SelectItem>)}</SelectContent>
                  </Select>
                </DetailSection>
              )}

              <div className="grid grid-cols-2 gap-4">
                <DetailSection icon={CalendarIcon} label="Check-in">
                  {editing ? <DatePickerField date={draft.checkIn} onChange={(d) => d && updateDraft({ checkIn: d })} />
                    : <p className="text-[14px]">{format(draft.checkIn, "dd MMM yyyy", { locale: es })}</p>}
                </DetailSection>
                <DetailSection icon={CalendarIcon} label="Check-out">
                  {editing ? <DatePickerField date={draft.checkOut} onChange={(d) => d && updateDraft({ checkOut: d })} />
                    : <p className="text-[14px]">{format(draft.checkOut, "dd MMM yyyy", { locale: es })}</p>}
                </DetailSection>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <CountField icon={Users} label="Adultos" value={draft.adults} editing={editing} onChange={(v) => updateDraft({ adults: v })} min={1} />
                <CountField icon={Baby} label="Niños" value={draft.children} editing={editing} onChange={(v) => updateDraft({ children: v })} />
              </div>

              <Separator />

              <DetailSection icon={UtensilsCrossed} label="Alimentación">
                {editing ? (
                  <div className="space-y-2">
                    <MealCheck icon={Coffee} label="Desayuno" checked={draft.meals.breakfast} onChange={(v) => updateMeal("breakfast", v)} />
                    <MealCheck icon={Sun} label="Almuerzo" checked={draft.meals.lunch} onChange={(v) => updateMeal("lunch", v)} />
                    <MealCheck icon={Moon} label="Cena" checked={draft.meals.dinner} onChange={(v) => updateMeal("dinner", v)} />
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {!hasMeals && <p className="text-[14px] text-muted-foreground">Solo alojamiento</p>}
                    {draft.meals.breakfast && <GlassBadge variant="success" className="text-[11px]">🍳 Desayuno</GlassBadge>}
                    {draft.meals.lunch && <GlassBadge variant="success" className="text-[11px]">🥗 Almuerzo</GlassBadge>}
                    {draft.meals.dinner && <GlassBadge variant="success" className="text-[11px]">🍽️ Cena</GlassBadge>}
                  </div>
                )}
              </DetailSection>

              <DetailSection icon={StickyNote} label="Notas">
                {editing ? <Input value={draft.notes || ""} onChange={(e) => updateDraft({ notes: e.target.value })} placeholder="Observaciones..." className="h-8 text-[13px]" />
                  : <p className="text-[14px] text-muted-foreground">{draft.notes || "Sin notas"}</p>}
              </DetailSection>
            </TabsContent>

            {/* TAB: CARGOS / POS */}
            <TabsContent value="cargos" className="space-y-5 pb-6 mt-0">
              <DetailSection icon={Receipt} label="Cargos a la Habitación">
                <div className="space-y-3">
                  <div className="border border-border/50 rounded-xl p-3 bg-muted/20 space-y-2">
                    <p className="text-[11px] font-medium text-muted-foreground">Añadir nuevo cargo (POS)</p>
                    <Input placeholder="Concepto (Ej. Minibar)" value={newCharge.concept} onChange={(e) => setNewCharge(c => ({...c, concept: e.target.value}))} className="h-8 text-[13px]" />
                    <div className="grid grid-cols-2 gap-2">
                      <Input type="number" placeholder="Cantidad" value={newCharge.quantity || ''} onChange={(e) => setNewCharge(c => ({...c, quantity: Number(e.target.value)}))} className="h-8 text-[13px]" />
                      <Input type="number" placeholder="Valor unitario" value={newCharge.unitPrice || ''} onChange={(e) => setNewCharge(c => ({...c, unitPrice: Number(e.target.value)}))} className="h-8 text-[13px]" />
                    </div>
                    <Button variant="outline" size="sm" className="w-full text-[12px] h-8 gap-1.5" onClick={handleAddCharge}>
                      <Plus className="h-3.5 w-3.5" /> Agregar Cargo
                    </Button>
                  </div>

                  {draft.roomCharges && draft.roomCharges.length > 0 ? (
                    <div className="space-y-2">
                      {draft.roomCharges.map((c) => (
                        <div key={c.id} className="flex justify-between items-center bg-card border rounded-lg p-2 px-3 text-[12px]">
                          <div>
                            <p className="font-medium">{c.concept}</p>
                            <p className="text-[10px] text-muted-foreground">{c.quantity}x a {c.unitPrice.toLocaleString('es-CO')} COP</p>
                          </div>
                          <span className="font-semibold text-[13px] text-primary">{(c.quantity * c.unitPrice).toLocaleString('es-CO')} COP</span>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-[12px] text-muted-foreground">No hay cargos extra registrados.</p>}
                  
                  {totalCharges > 0 && (
                    <div className="flex justify-between font-semibold border-t pt-2 text-[14px]">
                      <span>Total Cargos Extra</span>
                      <span className="text-primary">{totalCharges.toLocaleString('es-CO')} COP</span>
                    </div>
                  )}
                </div>
              </DetailSection>
            </TabsContent>

            {/* TAB: PAGOS / DIAN */}
            <TabsContent value="pagos" className="space-y-5 pb-6 mt-0">
              <div className="grid grid-cols-2 gap-3 p-3 bg-muted/20 border border-border/50 rounded-xl">
                <div>
                  <p className="text-[11px] text-muted-foreground uppercase">Costo Total</p>
                  <p className="font-semibold text-primary">{grandTotal.toLocaleString('es-CO')} COP</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground uppercase">Saldo Pendiente</p>
                  <p className={cn("font-semibold", pendingBalance <= 0 ? "text-green-600" : "text-amber-600")}>
                    {pendingBalance.toLocaleString('es-CO')} COP
                  </p>
                </div>
              </div>

              <DetailSection icon={CreditCard} label="Registrar Pago">
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Button variant={newPayment.isAbono ? "default" : "outline"} size="sm" className="flex-1 h-7 text-[12px]" onClick={() => setNewPayment(p => ({...p, isAbono: true}))}>Abono</Button>
                    <Button variant={!newPayment.isAbono ? "default" : "outline"} size="sm" className="flex-1 h-7 text-[12px]" onClick={() => setNewPayment(p => ({...p, isAbono: false, amount: pendingBalance}))}>Pago Total</Button>
                  </div>
                  
                  <Input type="number" placeholder="Monto a pagar" value={newPayment.amount || ''} onChange={(e) => setNewPayment(p => ({...p, amount: Number(e.target.value)}))} className="h-8 text-[13px]" />
                  
                  <Select value={newPayment.method} onValueChange={(v) => setNewPayment(p => ({...p, method: v as "cash"|"card"|"transfer"}))}>
                    <SelectTrigger className="h-8 text-[13px]"><SelectValue placeholder="Método" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Efectivo</SelectItem>
                      <SelectItem value="card">Tarjeta Débito/Crédito</SelectItem>
                      <SelectItem value="transfer">Transferencia / QR</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button size="sm" className="w-full text-[12px] h-8 gap-1.5" onClick={handleAddPayment} disabled={pendingBalance <= 0}>
                    <Plus className="h-3.5 w-3.5" /> Procesar Pago
                  </Button>
                </div>
              </DetailSection>

              <Separator />

              <DetailSection icon={Receipt} label="Historial de Pagos">
                {draft.payments && draft.payments.length > 0 ? (
                  <div className="space-y-2">
                    {draft.payments.map((p) => (
                      <div key={p.id} className="flex justify-between items-center bg-card border rounded-lg p-2 px-3 text-[12px]">
                        <div>
                          <p className="font-medium">{p.amount.toLocaleString('es-CO')} COP</p>
                          <p className="text-[10px] text-muted-foreground uppercase">{p.method}</p>
                        </div>
                        <span className="text-[11px] text-muted-foreground">{format(p.date, "dd MMM HH:mm", { locale: es })}</span>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-[12px] text-muted-foreground">No se han registrado pagos.</p>}
              </DetailSection>

              <Separator />

              <DetailSection icon={FileCode} label="Facturación Electrónica DIAN">
                <Button variant="outline" size="sm" className="w-full text-[12px] h-8 gap-1.5 bg-blue-50/50 text-blue-700 hover:text-blue-800 border-blue-200 dark:bg-blue-950/20 dark:border-blue-900/30 dark:text-blue-400" onClick={handleGenerateDIAN}>
                  <FileCode className="h-3.5 w-3.5" /> Generar XML DIAN
                </Button>
                <p className="text-[10px] text-muted-foreground mt-1 text-center">Permite emitir la pre-factura o factura oficial hacia la DIAN.</p>
              </DetailSection>

            </TabsContent>
          </ScrollArea>
        </Tabs>

        <div className="px-5 py-3 border-t border-border/40 flex justify-between shrink-0">
          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive text-[12px] gap-1.5" onClick={handleDelete}>
            <Trash2 className="h-3.5 w-3.5" /> Eliminar
          </Button>
          {(editing || draft !== reservation) && (
            <Button size="sm" className="text-[12px] ios-pill" onClick={handleSave}>
              <Check className="h-3.5 w-3.5 mr-1" /> Guardar cambios
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function DetailSection({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        <Label className="text-[11px] uppercase tracking-wider font-medium">{label}</Label>
      </div>
      {children}
    </div>
  );
}

function CountField({ icon: Icon, label, value, editing, onChange, min = 0 }: {
  icon: React.ElementType; label: string; value: number; editing: boolean; onChange: (v: number) => void; min?: number;
}) {
  return (
    <DetailSection icon={Icon} label={label}>
      {editing ? <Input type="number" min={min} max={20} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-8 text-[13px]" />
        : <p className="text-[14px] font-medium">{value}</p>}
    </DetailSection>
  );
}

function MealCheck({ icon: Icon, label, checked, onChange }: { icon: React.ElementType; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(v === true)} />
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="text-[13px]">{label}</span>
    </div>
  );
}

function DatePickerField({ date, onChange }: { date: Date; onChange: (d: Date | undefined) => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="w-full justify-start text-left font-normal text-[13px] h-8">
          <CalendarIcon className="mr-2 h-3.5 w-3.5" />
          {format(date, "dd MMM yyyy", { locale: es })}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar mode="single" selected={date} onSelect={onChange} className="p-3 pointer-events-auto" />
      </PopoverContent>
    </Popover>
  );
}
