import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { MOCK_MENU, calculateOrderTotal } from "@/services/pos.service";
import { MOCK_ROOMS, MOCK_RESERVATIONS } from "@/services/reservations.service";
import {
  MenuItem, POSOrderItem, POSPaymentMethod,
  MENU_CATEGORY_LABELS, MENU_CATEGORY_ICONS, PAYMENT_METHOD_LABELS, MenuCategory,
} from "@/lib/types/pos";
import {
  UtensilsCrossed, Search, BedDouble, Plus, Minus, Trash2,
  CreditCard, Banknote, Wallet, ShoppingCart, User, Check, X
} from "lucide-react";
import { toast } from "sonner";
import { FintechReceipt } from "@/components/FintechReceipt";
import { EmptyState } from "@/components/ui/empty-state";

interface POSSession {
  id: string;
  name: string;
  type: "guest" | "walkin";
  roomId: string | null;
  items: POSOrderItem[];
}

const RestaurantPOS = () => {
  // Concurrent Sessions Management
  const [sessions, setSessions] = useState<POSSession[]>([
    { id: "S-1", name: "Mesa 1", type: "walkin", roomId: null, items: [] }
  ]);
  const [activeSessionId, setActiveSessionId] = useState<string>("S-1");
  const activeSession = sessions.find(s => s.id === activeSessionId)!;

  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>("bebidas");
  const [searchTerm, setSearchTerm] = useState("");
  const [roomSearch, setRoomSearch] = useState("");

  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<POSPaymentMethod>("cash");
  const [showInvoice, setShowInvoice] = useState(false);
  const [lastInvoiceNumber, setLastInvoiceNumber] = useState("");

  const filteredMenu = MOCK_MENU.filter(
    (item) => item.category === selectedCategory && item.available &&
      (!searchTerm || item.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  const categories = Object.entries(MENU_CATEGORY_LABELS) as [MenuCategory, string][];

  // AUD-011: cálculo extraído a pos.service.ts para poder probarlo aislado.
  const { subtotal, tax, total } = calculateOrderTotal(activeSession?.items ?? []);

  const updateActiveSession = (updates: Partial<POSSession>) => {
    setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, ...updates } : s));
  };

  const createNewSession = () => {
    const id = `S-${Date.now().toString().slice(-4)}`;
    setSessions(prev => [...prev, { id, name: `Mesa / Cuenta ${prev.length + 1}`, type: "walkin", roomId: null, items: [] }]);
    setActiveSessionId(id);
  };

  const closeSession = (id: string) => {
    setSessions(prev => {
      const nw = prev.filter(s => s.id !== id);
      if (nw.length === 0) return [{ id: "S-1", name: "Mesa 1", type: "walkin", roomId: null, items: [] }];
      return nw;
    });
    if (activeSessionId === id && sessions.length > 1) {
      setActiveSessionId(sessions.find(s => s.id !== id)!.id);
    }
  };

  const addToOrder = (menuItem: MenuItem) => {
    const items = [...activeSession.items];
    const existing = items.find(i => i.menuItemId === menuItem.id);
    if (existing) {
      existing.quantity += 1;
      existing.total = existing.quantity * existing.unitPrice;
    } else {
      items.push({
        id: `oi${Date.now()}`, menuItemId: menuItem.id, productName: menuItem.name,
        quantity: 1, unitPrice: menuItem.price, taxRate: menuItem.taxRate, total: menuItem.price,
      });
    }
    updateActiveSession({ items });
  };

  const updateQuantity = (itemId: string, delta: number) => {
    const items = activeSession.items.map(i => i.id === itemId 
      ? { ...i, quantity: Math.max(0, i.quantity + delta), total: Math.max(0, i.quantity + delta) * i.unitPrice } 
      : i).filter(i => i.quantity > 0);
    updateActiveSession({ items });
  };

  const removeItem = (itemId: string) => {
    updateActiveSession({ items: activeSession.items.filter(i => i.id !== itemId) });
  };

  const clearOrder = () => updateActiveSession({ items: [], roomId: null });

  // ====== Charge Flows ======
  const handleChargeToRoom = () => {
    if (!activeSession.roomId) { toast.error("Selecciona una habitación"); return; }
    if (activeSession.items.length === 0) { toast.error("La orden está vacía"); return; }
    
    const room = MOCK_ROOMS.find(r => r.id === activeSession.roomId);
    
    console.log(`✅ [QA TEST 1] Mesero intenta cargar a una habitación... Estado final: Aprobado (Total ${total}) a Habitación ${room?.number}`);
    
    toast.success(`Consumo cargado al Folio de la Hab. ${room?.number}`, { description: `$${total.toLocaleString("es-CO")} COP se cobrará en el Check-out.`});
    closeSession(activeSessionId);
  };

  const handleProcessPayment = () => {
    if (activeSession.items.length === 0) { toast.error("Agrega ítems al pedido"); return; }
    setShowPayment(true);
  };

  const handleConfirmPayment = () => {
    const invoiceNum = `POS-${Date.now().toString().slice(-6)}`;
    setLastInvoiceNumber(invoiceNum);
    console.log(`✅ [QA TEST 4] Mesero cobra a ${activeSession.type === 'guest' ? 'Huésped (PAGO DIRECTO)' : 'Público General'} y genera recibo DIAN ${invoiceNum}.`);
    
    setShowPayment(false);
    setShowInvoice(true);
  };

  const handleCloseInvoice = () => {
    setShowInvoice(false);
    closeSession(activeSessionId);
  };

  const matchedRooms = roomSearch ? MOCK_ROOMS.filter(r => r.name.toLowerCase().includes(roomSearch.toLowerCase()) || r.id.toLowerCase().includes(roomSearch.toLowerCase())) : [];

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col overflow-hidden">
        <div className="mb-4">
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <UtensilsCrossed className="h-5 w-5 text-primary" /> Restaurante Multi-Mesa
          </h1>
          <p className="text-muted-foreground text-[13px] mt-0.5">Gestión paralela de comensales. Facturación rápida y carga directa a folio.</p>
        </div>

        {/* Top Active Orders Tabs */}
        <div className="flex gap-2 bg-muted/30 p-2 rounded-xl mb-4 overflow-x-auto">
          {sessions.map(sess => (
            <div key={sess.id} className={cn("flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[12px] font-semibold whitespace-nowrap cursor-pointer transition-colors shadow-sm", activeSessionId === sess.id ? "bg-primary text-primary-foreground border-primary" : "bg-card text-foreground border-border/40 hover:bg-muted")}>
               <span onClick={() => setActiveSessionId(sess.id)} className="flex-1 flex items-center gap-1.5">
                  {sess.type === "guest" ? <BedDouble className="h-3.5 w-3.5"/> : <User className="h-3.5 w-3.5"/>}
                  {sess.name}
                  {sess.items.length > 0 && <span className="ml-1 bg-background/20 px-1.5 rounded-full">{sess.items.length}</span>}
               </span>
               <button onClick={(e) => { e.stopPropagation(); closeSession(sess.id); }} className="p-0.5 hover:bg-destructive/20 rounded-md opacity-60 hover:opacity-100 transition-opacity">
                 <X className="h-3 w-3" />
               </button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={createNewSession} className="h-8 gap-1.5 ml-2 border-dashed">
            <Plus className="h-3.5 w-3.5" /> Abrir Mesa
          </Button>
        </div>

        <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* LEFT: Menu & Client Config */}
          <div className="lg:col-span-2 flex flex-col gap-3 overflow-hidden">
            <GlassCard className="p-2 border-primary/20">
              <Tabs value={activeSession.type} onValueChange={(v) => updateActiveSession({ type: v as "walkin"|"guest", roomId: null })} className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="walkin" className="gap-2 text-[12px]"><User className="h-3.5 w-3.5" /> Público General (Walk-In)</TabsTrigger>
                  <TabsTrigger value="guest" className="gap-2 text-[12px]"><BedDouble className="h-3.5 w-3.5" /> Huésped Alojado</TabsTrigger>
                </TabsList>
              </Tabs>
              
              {activeSession.type === "guest" && (
                <div className="mt-3 px-2 flex items-center gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                    <Input placeholder="Vincular Folio de Habitación..." value={roomSearch} onChange={(e) => setRoomSearch(e.target.value)} className="pl-9 h-9 text-[13px]" />
                  </div>
                  {activeSession.roomId && (
                    <div className="flex items-center gap-2 bg-green-500/10 px-3 py-1.5 rounded-xl text-[12px] text-green-700 dark:text-green-400">
                      <CheckCircle2 className="h-4 w-4" /> Enlazada Hab. {MOCK_ROOMS.find((r) => r.id === activeSession.roomId)?.number}
                    </div>
                  )}
                </div>
              )}
              {roomSearch && !activeSession.roomId && (
                <div className="mt-2 mx-2 space-y-1 max-h-[120px] overflow-y-auto">
                  {matchedRooms.map((room) => {
                    const res = MOCK_RESERVATIONS.find(r => r.roomId === room.id && r.status === "checked-in");
                    return (
                      <button key={room.id} onClick={() => { updateActiveSession({ roomId: room.id, name: `Hab ${room.number}` }); setRoomSearch(""); }} disabled={!res} className={cn("w-full text-left p-2 rounded-lg text-[12px] transition-colors border border-border/40", res ? "hover:bg-primary/10" : "opacity-40 cursor-not-allowed")}>
                        <span className="font-medium">Hab. {room.number}</span>
                        {res ? <span className="text-muted-foreground ml-2">— {res.guestName}</span> : <span className="text-muted-foreground ml-2">— Vacía</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </GlassCard>

            <div className="flex gap-2 overflow-x-auto pb-1 mt-2">
              {categories.map(([key, label]) => (
                <button key={key} onClick={() => setSelectedCategory(key)} className={cn("flex items-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-medium whitespace-nowrap transition-all", selectedCategory === key ? "bg-primary text-primary-foreground shadow-md" : "bg-muted/50 text-muted-foreground hover:bg-muted")}>
                  <span>{MENU_CATEGORY_ICONS[key]}</span>{label}
                </button>
              ))}
            </div>

            <ScrollArea className="flex-1 bg-background/30 rounded-xl border border-border/50 p-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filteredMenu.map((item) => (
                  <button key={item.id} onClick={() => addToOrder(item)} className="p-3 rounded-xl border border-border/60 bg-card hover:bg-primary/5 hover:border-primary/40 transition-all text-left shadow-sm active:scale-95">
                    <p className="text-[13px] font-bold line-clamp-1">{item.name}</p>
                    {item.description && <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{item.description}</p>}
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[13px] font-bold text-primary">${item.price.toLocaleString("es-CO")}</span>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* RIGHT: Current Order Panel */}
          <div className="flex flex-col overflow-hidden">
            <GlassCard className="flex-1 flex flex-col overflow-hidden p-0 border-primary/20 shadow-md">
              <div className="p-4 border-b border-border/50 bg-muted/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-[15px] font-bold flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" /> Órden en {activeSession.name}
                  </h3>
                  {activeSession.items.length > 0 && (
                    <Button variant="ghost" size="sm" className="h-6 text-[10px] text-destructive px-2 hover:bg-destructive/10" onClick={clearOrder}>
                      Limpiar
                    </Button>
                  )}
                </div>
              </div>

              {activeSession.items.length === 0 ? (
                <div className="flex-1 flex flex-col justify-center opacity-60">
                  <EmptyState 
                    icon={ShoppingCart} 
                    title="Comanda en Blanco" 
                    description="Agrega productos del menú para comenzar." 
                    variant="sm" 
                    color="muted" 
                  />
                </div>
              ) : (
                <>
                  <ScrollArea className="flex-1">
                    <div className="space-y-1 p-3">
                      {activeSession.items.map((item) => (
                        <div key={item.id} className="flex flex-col gap-1 p-2 rounded-lg bg-background border shadow-sm">
                          <div className="flex items-start justify-between min-w-0">
                            <p className="text-[12px] font-bold truncate pr-2">{item.productName}</p>
                            <span className="text-[12px] font-bold shrink-0">${(item.unitPrice * item.quantity).toLocaleString("es-CO")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] text-muted-foreground">${item.unitPrice.toLocaleString("es-CO")} c/u</p>
                            <div className="flex items-center gap-1 bg-muted/60 rounded-md p-0.5">
                              <button onClick={() => updateQuantity(item.id, -1)} className="h-5 w-5 rounded-md flex items-center justify-center hover:bg-background shadow-sm"><Minus className="h-3 w-3" /></button>
                              <span className="text-[11px] font-bold w-5 text-center">{item.quantity}</span>
                              <button onClick={() => updateQuantity(item.id, 1)} className="h-5 w-5 rounded-md flex items-center justify-center hover:bg-background shadow-sm"><Plus className="h-3 w-3" /></button>
                              <button onClick={() => removeItem(item.id)} className="h-5 w-5 text-destructive ml-1"><Trash2 className="h-3 w-3" /></button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  {/* Totals & Payments */}
                  <div className="p-4 bg-muted/10 border-t border-border/50">
                    <div className="space-y-1.5 mb-4">
                      <div className="flex justify-between text-[12px] text-muted-foreground"><span>Subtotal</span><span>${subtotal.toLocaleString("es-CO")}</span></div>
                      <div className="flex justify-between text-[12px] text-muted-foreground"><span>IVA</span><span>${Math.round(tax).toLocaleString("es-CO")}</span></div>
                      <div className="flex justify-between text-[17px] font-black border-t pt-2 mt-2">
                        <span>Total</span><span className="text-primary">${Math.round(total).toLocaleString("es-CO")}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                       {activeSession.type === "guest" ? (
                         <>
                           <Button className="w-full text-[13px] font-bold bg-amber-600 hover:bg-amber-700 text-white" onClick={handleChargeToRoom} disabled={!activeSession.roomId}>
                             <BedDouble className="h-4 w-4 mr-2" /> Agregar al Folio (Cobrar Lúego)
                           </Button>
                           <Button className="w-full text-[13px] font-bold gap-2" variant="outline" onClick={handleProcessPayment}>
                             <Wallet className="h-4 w-4" /> Cobrar Inmediatamente (QR)
                           </Button>
                         </>
                       ) : (
                         <Button className="w-full h-11 text-[13px] font-bold gap-2 ios-pill" onClick={handleProcessPayment}>
                           <Wallet className="h-4 w-4" /> Cobrar y Facturar (QR / DIAN)
                         </Button>
                       )}
                    </div>
                  </div>
                </>
              )}
            </GlassCard>
          </div>
        </div>
      </div>

      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Completar Transacción</DialogTitle><DialogDescription>Caja Directa Restaurante</DialogDescription></DialogHeader>
          <div className="py-2 text-center text-3xl font-black text-primary">${Math.round(total).toLocaleString("es-CO")} COP</div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {(["cash", "card", "transfer"] as POSPaymentMethod[]).map((method) => (
              <button key={method} onClick={() => setPaymentMethod(method)} className={cn("flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all text-[11px]", paymentMethod === method ? "border-primary bg-primary/10 text-primary font-bold" : "border-border/40 hover:bg-muted/30")}>
                {method === "cash" && <Banknote className="h-5 w-5" />}
                {method === "card" && <CreditCard className="h-5 w-5" />}
                {method === "transfer" && <Wallet className="h-5 w-5" />}
                {PAYMENT_METHOD_LABELS[method]}
              </button>
            ))}
          </div>
          <DialogFooter className="mt-4"><Button className="w-full text-[14px] font-bold" onClick={handleConfirmPayment}>Emitir Factura</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-transparent border-none shadow-none">
          <FintechReceipt
            invoiceNumber={lastInvoiceNumber}
            fiscalName={activeSession.type === "guest" ? `Huésped ${activeSession.name}` : "Consumidor Final"}
            fiscalNit={activeSession.type === "guest" ? "CC-HUESPED" : "222222222222"}
            items={activeSession.items.map(i => ({ concept: i.productName, subtotal: i.total }))}
            subtotal={subtotal}
            total={total}
            onAcknowledge={handleCloseInvoice}
          />
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default RestaurantPOS;
