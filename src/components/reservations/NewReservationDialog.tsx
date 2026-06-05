import { useState, useEffect } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { CalendarIcon, Coffee, Sun, Moon, Plus, Trash2, Car } from "lucide-react";
import { cn } from "@/lib/utils";
import { useHotel } from "@/contexts/HotelContext";
import { Room, Reservation, MealPlan, AdditionalGuest, VehicleInfo, COUNTRIES, VEHICLE_TYPES } from "./types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface NewReservationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rooms: Room[];
  prefillRoomId?: string;
  prefillDate?: Date;
  onSave: (reservation: Omit<Reservation, "id">) => void;
}

const emptyGuest = (): AdditionalGuest => ({ firstName: "", lastName: "", docType: "dni", docNumber: "", country: "" });
const emptyVehicle = (): VehicleInfo => ({ plate: "", brand: "", color: "", type: "car" });

export function NewReservationDialog({ open, onOpenChange, rooms, prefillRoomId, prefillDate, onSave }: NewReservationDialogProps) {
  const { acceptsPets } = useHotel();
  const [guestName, setGuestName] = useState("");
  const [roomId, setRoomId] = useState(prefillRoomId || "");
  const [checkIn, setCheckIn] = useState<Date | undefined>(prefillDate);
  const [checkOut, setCheckOut] = useState<Date | undefined>();
  const [status, setStatus] = useState<Reservation["status"]>("confirmed");
  const [country, setCountry] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [pets, setPets] = useState(0);
  const [vehicles, setVehicles] = useState(0);
  const [meals, setMeals] = useState<MealPlan>({ breakfast: false, lunch: false, dinner: false });
  const [notes, setNotes] = useState("");
  const [additionalGuests, setAdditionalGuests] = useState<AdditionalGuest[]>([]);
  const [vehicleInfo, setVehicleInfo] = useState<VehicleInfo[]>([]);

  // Simulating room availability fetch
  useEffect(() => {
    if (checkIn && checkOut) {
      console.log(`[Módulo Nueva Reserva] - Consultando habitaciones disponibles de ${format(checkIn, "yyyy-MM-dd")} a ${format(checkOut, "yyyy-MM-dd")}...`);
    }
  }, [checkIn, checkOut]);

  // Sync additional guests count with adults + children
  const totalOtherPeople = (adults - 1) + children;

  const handleSave = () => {
    if (!guestName || !roomId || !checkIn || !checkOut) return;
    onSave({
      guestName, roomId, checkIn, checkOut, status, country, adults, children, pets, vehicles, meals,
      notes: notes || undefined,
      additionalGuests: additionalGuests.length > 0 ? additionalGuests : undefined,
      vehicleInfo: vehicleInfo.length > 0 ? vehicleInfo : undefined,
    });
    resetForm();
    onOpenChange(false);
  };

  const resetForm = () => {
    setGuestName(""); setRoomId(""); setCheckIn(undefined); setCheckOut(undefined);
    setCountry(""); setAdults(1); setChildren(0); setPets(0); setVehicles(0);
    setMeals({ breakfast: false, lunch: false, dinner: false }); setNotes("");
    setAdditionalGuests([]); setVehicleInfo([]);
  };

  const updateAdditionalGuest = (idx: number, partial: Partial<AdditionalGuest>) => {
    setAdditionalGuests((prev) => prev.map((g, i) => i === idx ? { ...g, ...partial } : g));
  };

  const updateVehicle = (idx: number, partial: Partial<VehicleInfo>) => {
    setVehicleInfo((prev) => prev.map((v, i) => i === idx ? { ...v, ...partial } : v));
  };

  // Auto-manage additional guests
  const handleAdultsChange = (val: number) => {
    setAdults(val);
    adjustGuestList(val, children);
  };

  const handleChildrenChange = (val: number) => {
    setChildren(val);
    adjustGuestList(adults, val);
  };

  const adjustGuestList = (a: number, c: number) => {
    const needed = Math.max(0, (a - 1) + c);
    setAdditionalGuests((prev) => {
      if (prev.length < needed) return [...prev, ...Array.from({ length: needed - prev.length }, emptyGuest)];
      return prev.slice(0, needed);
    });
  };

  // Auto-manage vehicles
  const handleVehiclesChange = (val: number) => {
    setVehicles(val);
    setVehicleInfo((prev) => {
      if (prev.length < val) return [...prev, ...Array.from({ length: val - prev.length }, emptyVehicle)];
      return prev.slice(0, val);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg ios-rounded max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Nueva Reserva</DialogTitle>
          <DialogDescription>Completa los datos para crear una nueva reserva.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60vh] pr-3">
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="space-y-1.5 focus-within:relative z-10">
                <Label className="text-[13px]">Check-in</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal text-[13px]", !checkIn && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                      {checkIn ? format(checkIn, "dd MMM yyyy", { locale: es }) : "Fecha de entrada"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={checkIn} onSelect={setCheckIn} className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-1.5 focus-within:relative z-10">
                <Label className="text-[13px]">Check-out</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal text-[13px]", !checkOut && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                      {checkOut ? format(checkOut, "dd MMM yyyy", { locale: es }) : "Fecha de salida"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={checkOut} onSelect={setCheckOut} className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="space-y-1.5">
                <Label className="text-[13px]">Habitación</Label>
                <Select value={roomId} onValueChange={setRoomId} disabled={!checkIn || !checkOut}>
                  <SelectTrigger><SelectValue placeholder={(!checkIn || !checkOut) ? "Selecciona fechas primero" : "Seleccionar"} /></SelectTrigger>
                  <SelectContent>{rooms.map((r) => <SelectItem key={r.id} value={r.id}>Hab. {r.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px]">Estado</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as Reservation["status"])}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="confirmed">Confirmada</SelectItem>
                    <SelectItem value="pending">Pendiente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div className="space-y-1.5">
                <Label htmlFor="guest" className="text-[13px]">Huésped principal</Label>
                <Input id="guest" placeholder="Nombre completo" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px]">País</Label>
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                  <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[13px]">Adultos</Label>
                <Input type="number" min={1} max={10} value={adults} onChange={(e) => handleAdultsChange(Number(e.target.value))} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[13px]">Niños</Label>
                <Input type="number" min={0} max={10} value={children} onChange={(e) => handleChildrenChange(Number(e.target.value))} />
              </div>
              {acceptsPets ? (
                <div className="space-y-1.5">
                  <Label className="text-[13px]">Mascotas</Label>
                  <Input type="number" min={0} max={5} value={pets} onChange={(e) => setPets(Number(e.target.value))} />
                </div>
              ) : (
                <div className="space-y-1.5 opacity-50">
                  <Label className="text-[13px] text-muted-foreground flex items-center gap-1">Mascotas <span className="text-[9px] bg-red-500/10 text-red-500 px-1 rounded">No Permitido</span></Label>
                  <Input type="number" value={0} disabled className="bg-muted cursor-not-allowed" />
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-[13px]">Vehículos</Label>
                <Input type="number" min={0} max={5} value={vehicles} onChange={(e) => handleVehiclesChange(Number(e.target.value))} />
              </div>
            </div>

            {/* Additional guests */}
            {additionalGuests.length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <Label className="text-[13px] font-semibold">Acompañantes ({additionalGuests.length})</Label>
                  {additionalGuests.map((guest, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-border/40 bg-muted/20 space-y-2">
                      <div className="text-[11px] font-medium text-muted-foreground">Persona {idx + 2}</div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input placeholder="Nombres" value={guest.firstName || ""} onChange={(e) => updateAdditionalGuest(idx, { firstName: e.target.value })} className="h-7 text-[12px]" />
                        <Input placeholder="Apellidos" value={guest.lastName || ""} onChange={(e) => updateAdditionalGuest(idx, { lastName: e.target.value })} className="h-7 text-[12px]" />
                      </div>
                      <div className="grid grid-cols-[1fr_auto] gap-2 items-center">
                        <Input placeholder="Nº documento" value={guest.docNumber} onChange={(e) => updateAdditionalGuest(idx, { docNumber: e.target.value })} className="h-7 text-[12px]" />
                        <Select value={guest.docType} onValueChange={(v) => updateAdditionalGuest(idx, { docType: v as AdditionalGuest["docType"] })}>
                          <SelectTrigger className="h-7 text-[12px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="dni">DNI / Cédula</SelectItem>
                            <SelectItem value="passport">Pasaporte</SelectItem>
                            <SelectItem value="cedula">Cédula Extranjería</SelectItem>
                          </SelectContent>
                        </Select>
                        <Select value={guest.country || ""} onValueChange={(v) => updateAdditionalGuest(idx, { country: v })}>
                          <SelectTrigger className="h-7 text-[12px]"><SelectValue placeholder="País" /></SelectTrigger>
                          <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Vehicle details */}
            {vehicleInfo.length > 0 && (
              <>
                <Separator />
                <div className="space-y-3">
                  <Label className="text-[13px] font-semibold flex items-center gap-1.5"><Car className="h-3.5 w-3.5" /> Vehículos ({vehicleInfo.length})</Label>
                  {vehicleInfo.map((v, idx) => (
                    <div key={idx} className="p-3 rounded-xl border border-border/40 bg-muted/20 space-y-2">
                      <div className="text-[11px] font-medium text-muted-foreground">Vehículo {idx + 1}</div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input placeholder="Placa" value={v.plate} onChange={(e) => updateVehicle(idx, { plate: e.target.value })} className="h-7 text-[12px]" />
                        <Select value={v.type} onValueChange={(val) => updateVehicle(idx, { type: val as VehicleInfo["type"] })}>
                          <SelectTrigger className="h-7 text-[12px]"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {(Object.entries(VEHICLE_TYPES) as [VehicleInfo["type"], string][]).map(([k, label]) => (
                              <SelectItem key={k} value={k}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Input placeholder="Marca" value={v.brand} onChange={(e) => updateVehicle(idx, { brand: e.target.value })} className="h-7 text-[12px]" />
                        <Input placeholder="Color" value={v.color} onChange={(e) => updateVehicle(idx, { color: e.target.value })} className="h-7 text-[12px]" />
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Meal selection */}
            <div className="space-y-2">
              <Label className="text-[13px]">Alimentación</Label>
              <div className="flex gap-4">
                <MealCheck icon={Coffee} label="Desayuno" checked={meals.breakfast} onChange={(v) => setMeals((m) => ({ ...m, breakfast: v }))} />
                <MealCheck icon={Sun} label="Almuerzo" checked={meals.lunch} onChange={(v) => setMeals((m) => ({ ...m, lunch: v }))} />
                <MealCheck icon={Moon} label="Cena" checked={meals.dinner} onChange={(v) => setMeals((m) => ({ ...m, dinner: v }))} />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-[13px]">Notas</Label>
              <Input placeholder="Observaciones adicionales..." value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave} disabled={!guestName || !roomId || !checkIn || !checkOut}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MealCheck({ icon: Icon, label, checked, onChange }: { icon: React.ElementType; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-1.5">
      <Checkbox checked={checked} onCheckedChange={(v) => onChange(v === true)} />
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="text-[13px]">{label}</span>
    </div>
  );
}
