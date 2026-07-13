// ============================================================
// NessaStay PMS — Admin: Tarifas del Hotel
// ============================================================

import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_ROOM_RATES } from "@/services/tenants.service";
import { RoomRate, RateType, RATE_TYPE_LABELS, RoomType, ROOM_TYPE_LABELS_ADMIN } from "@/lib/types/auth";
import { DollarSign, Plus, Trash2, Pencil, Tag, Calendar, Percent } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const RATE_COLORS: Record<RateType, string> = {
  base: "bg-blue-500/10 text-blue-600 border-blue-500/20",
  high_season: "bg-red-500/10 text-red-600 border-red-500/20",
  low_season: "bg-green-500/10 text-green-600 border-green-500/20",
  promo: "bg-purple-500/10 text-purple-600 border-purple-500/20",
};

const AdminRates = () => {
  const { session } = useAuth();
  const propertyId = session?.property.id || "";

  const [rates, setRates] = useState<RoomRate[]>(
    MOCK_ROOM_RATES.filter((r) => r.propertyId === propertyId)
  );
  const [showCreate, setShowCreate] = useState(false);
  const [editingRate, setEditingRate] = useState<RoomRate | null>(null);

  // Form
  const [formName, setFormName] = useState("");
  const [formType, setFormType] = useState<RateType>("base");
  const [formAmount, setFormAmount] = useState("");
  const [formDiscount, setFormDiscount] = useState("");
  const [formStartDate, setFormStartDate] = useState("");
  const [formEndDate, setFormEndDate] = useState("");
  const [formRoomTypes, setFormRoomTypes] = useState<RoomType[]>(["single", "double"]);

  const allRoomTypes: RoomType[] = ["single", "double", "twin", "suite", "deluxe", "family"];

  const resetForm = () => {
    setFormName("");
    setFormType("base");
    setFormAmount("");
    setFormDiscount("");
    setFormStartDate("");
    setFormEndDate("");
    setFormRoomTypes(["single", "double"]);
    setEditingRate(null);
  };

  const openEdit = (rate: RoomRate) => {
    setEditingRate(rate);
    setFormName(rate.name);
    setFormType(rate.type);
    setFormAmount(String(rate.amount));
    setFormDiscount(String(rate.discountPercent || ""));
    setFormStartDate(rate.startDate ? format(rate.startDate, "yyyy-MM-dd") : "");
    setFormEndDate(rate.endDate ? format(rate.endDate, "yyyy-MM-dd") : "");
    setFormRoomTypes(rate.roomTypes);
    setShowCreate(true);
  };

  const toggleRoomType = (type: RoomType) => {
    setFormRoomTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleSave = () => {
    if (!formName.trim() || !formAmount) {
      toast.error("Completa los campos obligatorios"); return;
    }
    if (formRoomTypes.length === 0) {
      toast.error("Selecciona al menos un tipo de habitación"); return;
    }

    const rateData: Omit<RoomRate, "id"> = {
      propertyId,
      name: formName,
      type: formType,
      amount: Number(formAmount),
      roomTypes: formRoomTypes,
      active: true,
      ...(formDiscount ? { discountPercent: Number(formDiscount) } : {}),
      ...(formStartDate ? { startDate: new Date(formStartDate) } : {}),
      ...(formEndDate ? { endDate: new Date(formEndDate) } : {}),
    };

    if (editingRate) {
      setRates((prev) => prev.map((r) =>
        r.id === editingRate.id ? { ...r, ...rateData } : r
      ));
      toast.success("Tarifa actualizada");
    } else {
      setRates((prev) => [...prev, { id: `rate${Date.now()}`, ...rateData }]);
      toast.success("Tarifa creada exitosamente");
    }
    setShowCreate(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    setRates((prev) => prev.filter((r) => r.id !== id));
    toast.success("Tarifa eliminada");
  };

  const handleToggle = (id: string) => {
    setRates((prev) => prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));
  };

  return (
    <div className="h-full w-full">
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Tarifas del Hotel</h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">
                Configura tarifas base, temporadas y ofertas para {session?.property.name}
              </p>
            </div>
            <Button onClick={() => { resetForm(); setShowCreate(true); }} className="gap-2">
              <Plus className="h-4 w-4" /> Nueva Tarifa
            </Button>
          </div>

          {/* Rates list */}
          <div className="space-y-3">
            {rates.map((rate) => (
              <GlassCard
                key={rate.id}
                className={`${!rate.active ? "opacity-50" : ""}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${RATE_COLORS[rate.type]}`}>
                      {rate.type === "promo" ? <Percent className="h-5 w-5" /> :
                       rate.type === "base" ? <DollarSign className="h-5 w-5" /> :
                       <Calendar className="h-5 w-5" />}
                    </div>
                    <div>
                      <h3 className="text-[14px] font-semibold">{rate.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium border ${RATE_COLORS[rate.type]}`}>
                          {RATE_TYPE_LABELS[rate.type]}
                        </span>
                        {rate.discountPercent && (
                          <span className="text-[10px] bg-green-500/10 text-green-600 px-2 py-0.5 rounded-full font-medium">
                            -{rate.discountPercent}%
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        {rate.roomTypes.map((rt) => (
                          <span key={rt} className="text-[9px] bg-muted px-1.5 py-0.5 rounded">
                            {ROOM_TYPE_LABELS_ADMIN[rt]}
                          </span>
                        ))}
                      </div>
                      {rate.startDate && rate.endDate && (
                        <p className="text-[11px] text-muted-foreground mt-1">
                          📅 {format(rate.startDate, "d MMM", { locale: es })} — {format(rate.endDate, "d MMM yyyy", { locale: es })}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <p className="text-[18px] font-bold">
                      ${rate.amount.toLocaleString("es-CO")}
                      <span className="text-[11px] font-normal text-muted-foreground ml-0.5">COP</span>
                    </p>
                    <div className="flex items-center gap-1">
                      <Switch checked={rate.active} onCheckedChange={() => handleToggle(rate.id)} />
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(rate)}>
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(rate.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          {rates.length === 0 && (
            <GlassCard>
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                <Tag className="h-10 w-10 mb-3 opacity-20" />
                <p className="text-[13px]">No hay tarifas configuradas</p>
              </div>
            </GlassCard>
          )}
        </div>
      </ScrollArea>

      {/* Create/Edit Dialog */}
      <Dialog open={showCreate} onOpenChange={(v) => { if (!v) { setShowCreate(false); resetForm(); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingRate ? "Editar Tarifa" : "Nueva Tarifa"}</DialogTitle>
            <DialogDescription>
              {editingRate ? "Modifica la tarifa seleccionada" : "Crea una nueva tarifa para las habitaciones del hotel"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="space-y-1.5">
              <Label className="text-[12px]">Nombre de la Tarifa *</Label>
              <Input value={formName} onChange={(e) => setFormName(e.target.value)} className="h-9" placeholder="Ej. Tarifa Fin de Semana" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[12px]">Tipo *</Label>
                <Select value={formType} onValueChange={(v) => setFormType(v as RateType)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Object.entries(RATE_TYPE_LABELS) as [RateType, string][]).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[12px]">Monto (COP) *</Label>
                <Input type="number" value={formAmount} onChange={(e) => setFormAmount(e.target.value)} className="h-9" placeholder="180000" />
              </div>
            </div>
            {formType === "promo" && (
              <div className="space-y-1.5">
                <Label className="text-[12px]">Descuento (%)</Label>
                <Input type="number" value={formDiscount} onChange={(e) => setFormDiscount(e.target.value)} className="h-9" placeholder="15" max="100" />
              </div>
            )}
            {(formType === "high_season" || formType === "low_season" || formType === "promo") && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[12px]">Fecha inicio</Label>
                  <Input type="date" value={formStartDate} onChange={(e) => setFormStartDate(e.target.value)} className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px]">Fecha fin</Label>
                  <Input type="date" value={formEndDate} onChange={(e) => setFormEndDate(e.target.value)} className="h-9" />
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label className="text-[12px]">Aplica a tipos de habitación:</Label>
              <div className="flex flex-wrap gap-2">
                {allRoomTypes.map((rt) => (
                  <button
                    key={rt}
                    type="button"
                    onClick={() => toggleRoomType(rt)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                      formRoomTypes.includes(rt)
                        ? "bg-primary/10 border-primary/30 text-primary font-medium"
                        : "bg-muted/20 border-border/40 text-muted-foreground"
                    }`}
                  >
                    {ROOM_TYPE_LABELS_ADMIN[rt]}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreate(false); resetForm(); }}>Cancelar</Button>
            <Button onClick={handleSave}>{editingRate ? "Guardar" : "Crear Tarifa"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminRates;
