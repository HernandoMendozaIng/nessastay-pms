import { useState, useRef } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard, GlassBadge } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { LogIn, LogOut, Search, User, MapPin, FileText, Camera, BedDouble, Check, Upload, PenLine, Car, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { MOCK_ROOMS, MOCK_RESERVATIONS } from "@/components/reservations/mockData";
import { Reservation, ROOM_TYPE_LABELS, STATUS_LABELS, COUNTRIES, AdditionalGuest, VehicleInfo, VEHICLE_TYPES } from "@/components/reservations/types";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { SignatureCanvas } from "@/components/reservations/SignatureCanvas";
import { WebcamScanner } from "@/components/reservations/WebcamScanner";
import { useHotel } from "@/contexts/HotelContext";

interface CheckInGuest {
  firstName: string;
  lastName: string;
  docType: "dni" | "passport" | "cedula";
  docNumber: string;
  country: string;
  phone: string;
  email: string;
  address: string;
  birthDate: string;
  gender: string;
  docImages: string[]; // data URLs or file names
}

interface DocumentToSign {
  id: string;
  title: string;
  signed: boolean;
  signatureDataUrl?: string;
}

const DEFAULT_DOCUMENTS: DocumentToSign[] = [
  { id: "reg", title: "Registro de Huéspedes", signed: false },
  { id: "terms", title: "Términos y Condiciones", signed: false },
  { id: "privacy", title: "Política de Privacidad", signed: false },
];

const CheckIn = () => {
  const { acceptsPets } = useHotel();
  const [tab, setTab] = useState("checkin");
  const [search, setSearch] = useState("");
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [guestData, setGuestData] = useState<CheckInGuest>({
    firstName: "", lastName: "", docType: "dni", docNumber: "", country: "", phone: "", email: "", address: "", docImages: [], birthDate: "", gender: ""
  });
  const [roomAssignment, setRoomAssignment] = useState("");
  const [additionalGuests, setAdditionalGuests] = useState<AdditionalGuest[]>([]);
  const [vehicleInfo, setVehicleInfo] = useState<VehicleInfo[]>([]);
  const [documents, setDocuments] = useState<DocumentToSign[]>(DEFAULT_DOCUMENTS.map((d) => ({ ...d })));
  const [sireData, setSireData] = useState({ visaType: "", passportNumber: "", entryDate: "" });
  
  // Custom Scanner State
  const [scannerOpen, setScannerOpen] = useState(false);
  const [activeScanTarget, setActiveScanTarget] = useState<"main" | number | null>(null);

  const [signatureOpen, setSignatureOpen] = useState(false);
  const [signingDoc, setSigningDoc] = useState<DocumentToSign | null>(null);

  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const eligibleReservations = MOCK_RESERVATIONS.filter((r) =>
    tab === "checkin"
      ? (r.status === "confirmed" || r.status === "pending")
      : r.status === "checked-in"
  ).filter((r) => !search || r.guestName.toLowerCase().includes(search.toLowerCase()));

  const handleSelectReservation = (res: Reservation) => {
    setSelectedReservation(res);
    
    // Attempt to split guestName into first and last
    const nameParts = res.guestName.split(" ");
    const fName = nameParts[0] || "";
    const lName = nameParts.slice(1).join(" ") || "";
    
    setGuestData((g) => ({ ...g, firstName: fName, lastName: lName, country: res.country || "", docImages: [] }));
    setRoomAssignment(res.roomId);
    const otherPeople = Math.max(0, (res.adults - 1) + res.children);
    setAdditionalGuests(Array.from({ length: otherPeople }, () => ({ firstName: "", lastName: "", docType: "dni" as const, docNumber: "", country: "" })));
    // Set vehicles
    setVehicleInfo(Array.from({ length: res.vehicles }, () => ({ plate: "", brand: "", color: "", type: "car" as const })));
    
    let docs = [...DEFAULT_DOCUMENTS.map((d) => ({ ...d }))];
    if (acceptsPets && res.pets && res.pets > 0) {
      docs.push({ id: "pets", title: "Reglamento de Mascotas", signed: false });
    }
    setDocuments(docs);
  };

  const handleScannerCapture = (dataUrl: string) => {
    if (activeScanTarget === "main") {
      setGuestData((g) => {
        const newImages = [...g.docImages, dataUrl];
        let newData = { ...g, docImages: newImages };
        if (newImages.length === 1) {
          newData = { ...newData, firstName: newData.firstName || "Juan", lastName: newData.lastName || "García", docNumber: newData.docNumber || "76543210", country: newData.country || "Perú", birthDate: newData.birthDate || "1990-05-15", gender: newData.gender || "M", phone: newData.phone || "+51 987 654 321", email: newData.email || "juan.garcia@email.com", address: newData.address || "Av. Principal 123, Lima" };
          toast.success("Datos extraídos automáticamente del documento principal.");
          // Herencia automática
          setAdditionalGuests(prev => prev.map(ag => ({ ...ag, country: ag.country || newData.country, phone: ag.phone || newData.phone, email: ag.email || newData.email, address: ag.address || newData.address })));
        }
        if (g.docType === "dni" && newImages.length === 2) toast.success("Frontal y posterior combinados y guardados en \\imágenes", { duration: 4000 });
        else if (g.docType !== "dni" && newImages.length === 1) toast.success("Documento guardado en \\imágenes.");
        return newData;
      });
    } else if (typeof activeScanTarget === "number") {
      setAdditionalGuests(prev => {
        const next = [...prev];
        const guestImages = next[activeScanTarget].docImages || [];
        next[activeScanTarget] = {
          ...next[activeScanTarget],
          firstName: next[activeScanTarget].firstName || "María", 
          lastName: next[activeScanTarget].lastName || "García", 
          docNumber: next[activeScanTarget].docNumber || "76543211", 
          birthDate: next[activeScanTarget].birthDate || "1992-08-22", 
          gender: next[activeScanTarget].gender || "F",
          country: next[activeScanTarget].country || guestData.country || "Perú", 
          phone: next[activeScanTarget].phone || guestData.phone || "", 
          email: next[activeScanTarget].email || guestData.email || "", 
          address: next[activeScanTarget].address || guestData.address || "",
          docImages: [...guestImages, dataUrl]
        };
        return next;
      });
      toast.success("Documento de acompañante escaneado correctamente.");
    }
  };

  const openScannerFor = (target: "main" | number) => {
    setActiveScanTarget(target);
    setScannerOpen(true);
  };

  const openSignature = (doc: DocumentToSign) => {
    setSigningDoc(doc);
    setSignatureOpen(true);
  };

  const handleSign = (signatureDataUrl: string) => {
    // Single signature logic: sign ALL unsigned documents automatically
    setDocuments((prev) => prev.map((d) => ({ ...d, signed: true, signatureDataUrl })));
    toast.success("Contratos firmados y generados en formato PDF", {
      description: "Los documentos PDF fueron guardados en la carpeta \\imágenes"
    });
  };

  const handleGenerarSIRE = () => {
    if (!sireData.visaType || !sireData.passportNumber || !sireData.entryDate) {
      toast.error("Completa todos los campos obligatorios del registro SIRE.");
      return;
    }
    console.log("[Módulo SIRE] - Generando reporte para Migración...");
    console.log("[Módulo SIRE] - Datos estructurados:", { huesped: guestData, sire: sireData });
    toast.success("Reporte SIRE generado correctamente");
  };

  const handleCompleteCheckIn = () => {
    if (!selectedReservation || !guestData.docNumber || !guestData.firstName) {
      toast.error("Completa los datos obligatorios"); return;
    }
    const unsignedDocs = documents.filter((d) => !d.signed);
    if (unsignedDocs.length > 0) {
      toast.error(`Faltan ${unsignedDocs.length} documento(s) por firmar`); return;
    }
    const todayStr = format(new Date(), "yyyy-MM-dd");
    const roomStr = MOCK_ROOMS.find((r) => r.id === roomAssignment)?.name || "000";
    toast.success(`Check-in completado para ${guestData.firstName} ${guestData.lastName}`, {
      description: `Creando ruta: /${todayStr}/Hab-${roomStr}/\nDocumentos organizados con éxito.`
    });
    resetForm();
  };

  const handleCompleteCheckOut = () => {
    if (!selectedReservation) { toast.error("Selecciona una reserva"); return; }
    toast.success(`Check-out completado para ${selectedReservation.guestName}`);
    resetForm();
  };

  const resetForm = () => {
    setSelectedReservation(null);
    setGuestData({ firstName: "", lastName: "", docType: "dni", docNumber: "", country: "", phone: "", email: "", address: "", docImages: [], birthDate: "", gender: "" });
    setRoomAssignment(""); setSearch("");
    setAdditionalGuests([]); setVehicleInfo([]);
    setDocuments(DEFAULT_DOCUMENTS.map((d) => ({ ...d })));
  };

  const updateAdditionalGuest = (idx: number, partial: Partial<AdditionalGuest>) => {
    setAdditionalGuests((prev) => prev.map((g, i) => i === idx ? { ...g, ...partial } : g));
  };

  const updateVehicle = (idx: number, partial: Partial<VehicleInfo>) => {
    setVehicleInfo((prev) => prev.map((v, i) => i === idx ? { ...v, ...partial } : v));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Check-in / Check-out</h1>
          <p className="text-muted-foreground text-[13px] mt-0.5">Registro de huéspedes y gestión documental</p>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="ios-pill">
            <TabsTrigger value="checkin" className="ios-pill gap-1.5 text-[13px]">
              <LogIn className="h-3.5 w-3.5" /> Check-in
            </TabsTrigger>
            <TabsTrigger value="checkout" className="ios-pill gap-1.5 text-[13px]">
              <LogOut className="h-3.5 w-3.5" /> Check-out
            </TabsTrigger>
          </TabsList>

          <TabsContent value="checkin" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Left: Reservation list */}
              <GlassCard className="lg:col-span-1">
                <div className="flex items-center gap-2 mb-3">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar reserva..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 text-[13px]" />
                </div>
                <ScrollArea className="h-[500px]">
                  <div className="space-y-2">
                    {eligibleReservations.length === 0 && (
                      <p className="text-muted-foreground text-[13px] text-center py-8">No hay reservas pendientes</p>
                    )}
                    {eligibleReservations.map((res) => {
                      const room = MOCK_ROOMS.find((r) => r.id === res.roomId);
                      const isSelected = selectedReservation?.id === res.id;
                      return (
                        <button
                          key={res.id}
                          onClick={() => handleSelectReservation(res)}
                          className={cn(
                            "w-full text-left p-3 rounded-xl transition-all border",
                            isSelected ? "liquid-glass-subtle border-primary/40" : "border-transparent hover:bg-accent/40"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[13px] font-medium">{res.guestName}</span>
                            <GlassBadge className="text-[10px]">{STATUS_LABELS[res.status]}</GlassBadge>
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-1">
                            Hab. {room?.name} · {format(res.checkIn, "dd MMM", { locale: es })} — {format(res.checkOut, "dd MMM", { locale: es })}
                          </div>
                          <div className="text-[10px] text-muted-foreground mt-0.5">
                            {res.adults} adulto(s){res.children > 0 && `, ${res.children} niño(s)`}{res.vehicles > 0 && `, ${res.vehicles} vehículo(s)`}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </GlassCard>

              {/* Right: Guest form */}
              <GlassCard className="lg:col-span-2">
                {!selectedReservation ? (
                  <div className="h-[500px] flex flex-col items-center justify-center text-muted-foreground">
                    <LogIn className="h-10 w-10 mb-3 opacity-30" />
                    <p className="text-[14px] font-medium">Selecciona una reserva</p>
                    <p className="text-[12px] mt-1">Elige una reserva de la lista para iniciar el check-in</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-5 pr-3">
                      {/* Main guest */}
                      <SectionHeader icon={User} title="Huésped Principal" />

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Nombres *</Label>
                          <Input value={guestData.firstName} onChange={(e) => setGuestData((g) => ({ ...g, firstName: e.target.value }))} className="h-8 text-[13px]" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Apellidos *</Label>
                          <Input value={guestData.lastName} onChange={(e) => setGuestData((g) => ({ ...g, lastName: e.target.value }))} className="h-8 text-[13px]" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Dirección</Label>
                          <Input value={guestData.address || ""} onChange={(e) => setGuestData((g) => ({ ...g, address: e.target.value }))} placeholder="Av. Principal 123" className="h-8 text-[13px]" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">País</Label>
                          <Select value={guestData.country} onValueChange={(v) => setGuestData((g) => ({ ...g, country: v }))}>
                            <SelectTrigger className="h-8 text-[13px]"><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                            <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                          </Select>
                        </div>
                      </div>

                      <Separator />

                      {/* Document */}
                      <SectionHeader icon={FileText} title="Documento de Identidad" />

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Tipo de documento</Label>
                          <Select value={guestData.docType} onValueChange={(v) => setGuestData((g) => ({ ...g, docType: v as CheckInGuest["docType"] }))}>
                            <SelectTrigger className="h-8 text-[13px]"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="dni">DNI / Cédula</SelectItem>
                              <SelectItem value="passport">Pasaporte</SelectItem>
                              <SelectItem value="cedula">Cédula Extranjería</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Número de documento *</Label>
                          <Input value={guestData.docNumber} onChange={(e) => setGuestData((g) => ({ ...g, docNumber: e.target.value }))} placeholder="Ej: 12345678" className="h-8 text-[13px]" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Fecha de nacimiento</Label>
                          <Input type="date" value={guestData.birthDate} onChange={(e) => setGuestData((g) => ({ ...g, birthDate: e.target.value }))} className="h-8 text-[13px]" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Sexo</Label>
                          <Select value={guestData.gender} onValueChange={(v) => setGuestData((g) => ({ ...g, gender: v }))}>
                            <SelectTrigger className="h-8 text-[13px]"><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="M">Masculino</SelectItem>
                              <SelectItem value="F">Femenino</SelectItem>
                              <SelectItem value="O">Otro</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Document capture */}
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="gap-1.5 text-[12px] flex-1 border-primary/30 text-primary hover:bg-primary/5 hover:text-primary mt-2" onClick={() => openScannerFor("main")}>
                          <Camera className="h-3.5 w-3.5" /> Escanear Documento
                        </Button>
                      </div>

                      {/* Captured images */}
                      {guestData.docImages.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                          {guestData.docImages.map((img, i) => (
                            <div key={i} className="relative w-20 h-14 rounded-lg overflow-hidden border border-border">
                              <img src={img} alt={`Doc ${i + 1}`} className="w-full h-full object-cover" />
                              <button
                                onClick={() => setGuestData((g) => ({ ...g, docImages: g.docImages.filter((_, j) => j !== i) }))}
                                className="absolute top-0.5 right-0.5 bg-destructive text-destructive-foreground rounded-full w-4 h-4 flex items-center justify-center text-[8px]"
                              >×</button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Teléfono</Label>
                          <Input value={guestData.phone} onChange={(e) => setGuestData((g) => ({ ...g, phone: e.target.value }))} placeholder="+1 234 567 890" className="h-8 text-[13px]" />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="text-[12px]">Email</Label>
                          <Input value={guestData.email} onChange={(e) => setGuestData((g) => ({ ...g, email: e.target.value }))} placeholder="huésped@email.com" className="h-8 text-[13px]" />
                        </div>
                      </div>

                      {/* Registro SIRE para extranjeros */}
                      {guestData.country && guestData.country !== "Colombia" && (
                        <>
                          <Separator />
                          <SectionHeader icon={FileText} title="Registro SIRE (Migración)" />
                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <Label className="text-[12px]">Tipo de Visa</Label>
                              <Select value={sireData.visaType} onValueChange={(v) => setSireData(s => ({ ...s, visaType: v }))}>
                                <SelectTrigger className="h-8 text-[13px]"><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="turista">Turista (PT)</SelectItem>
                                  <SelectItem value="trabajo">Trabajo (M)</SelectItem>
                                  <SelectItem value="residente">Residente (R)</SelectItem>
                                  <SelectItem value="negocios">Negocios (V)</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-[12px]">Nº Pasaporte</Label>
                              <Input value={sireData.passportNumber} onChange={(e) => setSireData(s => ({ ...s, passportNumber: e.target.value }))} className="h-8 text-[13px]" />
                            </div>
                            <div className="space-y-1.5">
                              <Label className="text-[12px]">Fecha Entrada</Label>
                              <Input type="date" value={sireData.entryDate} onChange={(e) => setSireData(s => ({ ...s, entryDate: e.target.value }))} className="h-8 text-[13px]" />
                            </div>
                          </div>
                          <Button variant="outline" size="sm" className="w-full text-[12px] h-8 mt-2" onClick={handleGenerarSIRE}>
                            Generar Reporte SIRE
                          </Button>
                        </>
                      )}

                      {/* Additional guests */}
                      {additionalGuests.length > 0 && (
                        <>
                          <Separator />
                          <SectionHeader icon={User} title={`Acompañantes (${additionalGuests.length})`} />
                          {additionalGuests.map((guest, idx) => (
                            <div key={idx} className="p-3 rounded-xl border border-border/40 bg-muted/20 space-y-2">
                              <div className="text-[11px] font-medium text-muted-foreground">Persona {idx + 2}</div>
                              <div className="grid grid-cols-2 gap-2">
                                <Input placeholder="Nombres" value={guest.firstName} onChange={(e) => updateAdditionalGuest(idx, { firstName: e.target.value })} className="h-7 text-[12px]" />
                                <Input placeholder="Apellidos" value={guest.lastName} onChange={(e) => updateAdditionalGuest(idx, { lastName: e.target.value })} className="h-7 text-[12px]" />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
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
                              <div className="grid grid-cols-2 gap-2">
                                <Input placeholder="Teléfono" value={guest.phone || ""} onChange={(e) => updateAdditionalGuest(idx, { phone: e.target.value })} className="h-7 text-[12px]" />
                                <Input placeholder="Email" value={guest.email || ""} onChange={(e) => updateAdditionalGuest(idx, { email: e.target.value })} className="h-7 text-[12px]" />
                              </div>
                              <div className="grid grid-cols-[1fr_auto] gap-2 items-center">
                                <Input placeholder="Dirección" value={guest.address || ""} onChange={(e) => updateAdditionalGuest(idx, { address: e.target.value })} className="h-7 text-[12px]" />
                                <Button variant="outline" size="sm" className="h-7 px-2 text-[11px] gap-1 border-primary/30 text-primary hover:bg-primary/5 hover:text-primary" onClick={() => openScannerFor(idx)}>
                                  <Camera className="h-3 w-3" /> Escanear Documento
                                </Button>
                              </div>
                              {/* Captured images relative to companion */}
                              {guest.docImages && guest.docImages.length > 0 && (
                                <div className="flex gap-2 flex-wrap mt-2">
                                  {guest.docImages.map((img, i) => (
                                    <div key={i} className="relative w-16 h-11 rounded border border-border overflow-hidden">
                                      <img src={img} alt={`Doc Acompañante ${i + 1}`} className="w-full h-full object-cover" />
                                      <button
                                        onClick={() => updateAdditionalGuest(idx, { docImages: guest.docImages!.filter((_, j) => j !== i) })}
                                        className="absolute top-0 right-0 bg-destructive text-destructive-foreground rounded-bl px-1 flex items-center justify-center text-[8px]"
                                      >×</button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </>
                      )}

                      {/* Vehicle details */}
                      {vehicleInfo.length > 0 && (
                        <>
                          <Separator />
                          <div className="flex items-center justify-between">
                            <SectionHeader icon={Car} title={`Vehículos (${vehicleInfo.length})`} />
                            {vehicleInfo.length < 1 + additionalGuests.length && (
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-7 text-[12px] gap-1 px-2 text-primary"
                                onClick={() => setVehicleInfo(prev => [...prev, { plate: "", brand: "", color: "", type: "car" }])}
                              >
                                <Plus className="h-3.5 w-3.5" /> Agregar Vehículo
                              </Button>
                            )}
                          </div>
                          {vehicleInfo.map((v, idx) => (
                            <div key={idx} className="p-3 rounded-xl border border-border/40 bg-muted/20 space-y-2 relative">
                              <div className="flex justify-between items-center text-[11px] font-medium text-muted-foreground">
                                <span>Vehículo {idx + 1}</span>
                                <button onClick={() => setVehicleInfo(prev => prev.filter((_, i) => i !== idx))} className="text-destructive hover:text-destructive/80 transition-colors">
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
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
                        </>
                      )}

                      <Separator />

                      {/* Room assignment */}
                      <SectionHeader icon={BedDouble} title="Asignación de Habitación" />
                      <Select value={roomAssignment} onValueChange={setRoomAssignment}>
                        <SelectTrigger className="h-8 text-[13px]"><SelectValue placeholder="Seleccionar habitación" /></SelectTrigger>
                        <SelectContent>
                          {MOCK_ROOMS.map((r) => (
                            <SelectItem key={r.id} value={r.id}>
                              Hab. {r.name} — {ROOM_TYPE_LABELS[r.type]} (Piso {r.floor})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Separator />

                      {/* Document signing */}
                      <SectionHeader icon={PenLine} title="Firma de Documentos" />
                      <div className="space-y-2">
                        {documents.map((doc) => (
                          <div key={doc.id} className={cn(
                            "flex items-center justify-between p-3 rounded-xl border transition-all",
                            doc.signed ? "border-green-500/40 bg-green-500/5" : "border-border/40"
                          )}>
                            <div className="flex items-center gap-2">
                              {doc.signed ? (
                                <div className="h-6 w-6 rounded-full flex items-center justify-center" style={{ backgroundColor: "rgba(34,197,94,0.2)" }}>
                                  <Check className="h-3.5 w-3.5" style={{ color: "#16A34A" }} />
                                </div>
                              ) : (
                                <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                                  <PenLine className="h-3 w-3 text-muted-foreground" />
                                </div>
                              )}
                              <span className="text-[13px]">{doc.title}</span>
                            </div>
                            {doc.signed ? (
                              <div className="w-16 h-8 rounded border border-border/40 overflow-hidden">
                                <img src={doc.signatureDataUrl} alt="Firma" className="w-full h-full object-contain" />
                              </div>
                            ) : (
                              <Button variant="outline" size="sm" className="h-7 text-[11px] gap-1" onClick={() => openSignature(doc)}>
                                <PenLine className="h-3 w-3" /> Firmar
                              </Button>
                            )}
                          </div>
                        ))}
                      </div>

                      <Button className="w-full ios-pill gap-2" onClick={handleCompleteCheckIn}>
                        <Check className="h-4 w-4" /> Completar Check-in
                      </Button>
                    </div>
                  </ScrollArea>
                )}
              </GlassCard>
            </div>
          </TabsContent>

          <TabsContent value="checkout" className="mt-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <GlassCard className="lg:col-span-1">
                <div className="flex items-center gap-2 mb-3">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Buscar huésped..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-8 text-[13px]" />
                </div>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-2">
                    {eligibleReservations.length === 0 && (
                      <p className="text-muted-foreground text-[13px] text-center py-8">No hay huéspedes hospedados</p>
                    )}
                    {eligibleReservations.map((res) => {
                      const room = MOCK_ROOMS.find((r) => r.id === res.roomId);
                      const isSelected = selectedReservation?.id === res.id;
                      return (
                        <button
                          key={res.id}
                          onClick={() => setSelectedReservation(res)}
                          className={cn(
                            "w-full text-left p-3 rounded-xl transition-all border",
                            isSelected ? "liquid-glass-subtle border-primary/40" : "border-transparent hover:bg-accent/40"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[13px] font-medium">{res.guestName}</span>
                            <GlassBadge variant="success" className="text-[10px]">Hospedado</GlassBadge>
                          </div>
                          <div className="text-[11px] text-muted-foreground mt-1">
                            Hab. {room?.name} · Check-out: {format(res.checkOut, "dd MMM yyyy", { locale: es })}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </GlassCard>

              <GlassCard className="lg:col-span-2">
                {!selectedReservation ? (
                  <div className="h-[400px] flex flex-col items-center justify-center text-muted-foreground">
                    <LogOut className="h-10 w-10 mb-3 opacity-30" />
                    <p className="text-[14px] font-medium">Selecciona un huésped</p>
                    <p className="text-[12px] mt-1">Elige un huésped hospedado para procesar el check-out</p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-[16px] font-semibold">{selectedReservation.guestName}</h3>
                        <p className="text-[12px] text-muted-foreground">
                          Hab. {MOCK_ROOMS.find((r) => r.id === selectedReservation.roomId)?.name} · {selectedReservation.country}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <GlassCard className="p-3">
                        <p className="text-[11px] text-muted-foreground uppercase tracking-wider">Check-in</p>
                        <p className="text-[14px] font-medium mt-1">{format(selectedReservation.checkIn, "dd MMM yyyy", { locale: es })}</p>
                      </GlassCard>
                      <GlassCard className="p-3">
                        <p className="text-[11px] text-muted-foreground uppercase tracking-wider">Check-out</p>
                        <p className="text-[14px] font-medium mt-1">{format(selectedReservation.checkOut, "dd MMM yyyy", { locale: es })}</p>
                      </GlassCard>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <p className="text-[12px] text-muted-foreground uppercase tracking-wider font-medium">Resumen de estancia</p>
                      <div className="grid grid-cols-3 gap-3 text-[13px]">
                        <div><span className="text-muted-foreground">Adultos:</span> {selectedReservation.adults}</div>
                        <div><span className="text-muted-foreground">Niños:</span> {selectedReservation.children}</div>
                        <div><span className="text-muted-foreground">Mascotas:</span> {selectedReservation.pets}</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {selectedReservation.meals.breakfast && <GlassBadge variant="success">🍳 Desayuno</GlassBadge>}
                      {selectedReservation.meals.lunch && <GlassBadge variant="success">🥗 Almuerzo</GlassBadge>}
                      {selectedReservation.meals.dinner && <GlassBadge variant="success">🍽️ Cena</GlassBadge>}
                      {!selectedReservation.meals.breakfast && !selectedReservation.meals.lunch && !selectedReservation.meals.dinner && (
                        <GlassBadge>Solo alojamiento</GlassBadge>
                      )}
                    </div>

                    <Button variant="destructive" className="w-full ios-pill gap-2" onClick={handleCompleteCheckOut}>
                      <LogOut className="h-4 w-4" /> Completar Check-out
                    </Button>
                  </div>
                )}
              </GlassCard>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Signature dialog */}
      <SignatureCanvas
        open={signatureOpen}
        onOpenChange={setSignatureOpen}
        guestName={`${guestData.firstName} ${guestData.lastName}`.trim()}
        documentTitle={signingDoc?.title || ""}
        onSign={handleSign}
      />

      {/* Webcam Scanner */}
      <WebcamScanner 
        open={scannerOpen}
        onOpenChange={setScannerOpen}
        onCapture={handleScannerCapture}
        title={activeScanTarget === "main" ? "Escanear Documento Principal" : `Escanear Documento Acompañante`}
        requiresTwoSided={
            activeScanTarget === "main" 
                ? (guestData.docType === "dni" || guestData.docType === "cedula")
                : (typeof activeScanTarget === "number" && (additionalGuests[activeScanTarget]?.docType === "dni" || additionalGuests[activeScanTarget]?.docType === "cedula"))
        }
      />
    </DashboardLayout>
  );
};

function SectionHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <h3 className="text-[14px] font-semibold">{title}</h3>
    </div>
  );
}

export default CheckIn;
