import { useState, useEffect } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, Calculator, CheckCircle2, History, AlertCircle, Building2, TrendingUp, Users } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { FintechReceipt } from "@/components/FintechReceipt";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { calculateCashierBalance } from "@/lib/services/cashier-calculations";

interface CashTransaction {
  id: string;
  type: "ingreso" | "egreso";
  amount: number;
  concept: string;
  method: "efectivo" | "transferencia" | "tarjeta";
  date: Date;
}

type SessionStatus = "cerrada" | "abierta" | "arqueo";

const Cashier = () => {
  const { session } = useAuth();
  const isAdmin = session?.user?.role === "super_admin" || session?.user?.role === "tenant_admin";
  


  const [status, setStatus] = useState<SessionStatus>("cerrada");
  const [baseAmount, setBaseAmount] = useState<number>(0);
  const [sessionStartDate, setSessionStartDate] = useState<Date | null>(null);
  const [transactions, setTransactions] = useState<CashTransaction[]>([]);

  // Dialog States
  const [openDialog, setOpenDialog] = useState<"none" | "abrir" | "ingreso" | "egreso" | "arqueo">("none");
  const [tempAmount, setTempAmount] = useState<string>("");
  const [tempConcept, setTempConcept] = useState<string>("");
  const [tempMethod, setTempMethod] = useState<"efectivo" | "transferencia" | "tarjeta">("efectivo");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoiceTx, setInvoiceTx] = useState<CashTransaction | null>(null);
  
  const [physicalCash, setPhysicalCash] = useState<string>("");
  const [showConfirmClose, setShowConfirmClose] = useState(false);

  // AUD-011: cálculo extraído a lib/services/cashier-calculations.ts para poder probarlo aislado.
  const declaredCash = Number(physicalCash) || 0;
  const { totalIngresos, totalEgresos, theoreticalBalance, discrepancy } = calculateCashierBalance(
    baseAmount,
    transactions,
    declaredCash
  );

  // Render for Administrators
  if (isAdmin) {
    return (
      <DashboardLayout>
        <ScrollArea className="h-full pr-3 pb-8">
          <div className="space-y-6 max-w-6xl mx-auto animate-in fade-in zoom-in-95">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Monitoreo de Tesorería (Global)</h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">Control cruzado de todos los puntos de venta, recepción y cajas.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <GlassCard className="p-5 relative overflow-hidden">
                <div className="absolute right-[-10px] top-[-10px] opacity-10"><Building2 className="h-24 w-24"/></div>
                <p className="text-[12px] font-bold text-muted-foreground uppercase opacity-80 mb-1">Total Ingresos Hoy</p>
                <h3 className="text-3xl font-bold text-green-600 dark:text-green-400">$8,450,000</h3>
                <p className="text-[11px] text-green-700/80 mt-1 flex items-center gap-1">+14% vs ayer <TrendingUp className="h-3 w-3"/></p>
              </GlassCard>
              <GlassCard className="p-5">
                <p className="text-[12px] font-bold text-muted-foreground uppercase opacity-80 mb-1">Bases Flotantes (Hotel)</p>
                <h3 className="text-3xl font-bold text-primary">$1,200,000</h3>
                <p className="text-[11px] text-muted-foreground mt-1">2 cajas (Recepción, Bar)</p>
              </GlassCard>
              <GlassCard className="p-5 border-amber-500/30">
                <p className="text-[12px] font-bold text-muted-foreground uppercase opacity-80 mb-1">Egresos Reportados</p>
                <h3 className="text-3xl font-bold text-amber-600 dark:text-amber-500">$340,000</h3>
                <p className="text-[11px] text-muted-foreground mt-1">Insumos y propinas pagadas</p>
              </GlassCard>
              <GlassCard className="p-5">
                <p className="text-[12px] font-bold text-muted-foreground uppercase opacity-80 mb-1">Cajas Activas</p>
                <h3 className="text-3xl font-bold flex items-center gap-3">
                  <span className="relative flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-green-500"></span>
                  </span>
                  2/3 Turnos
                </h3>
              </GlassCard>
            </div>

            <GlassCard className="p-5">
              <h3 className="text-[15px] font-bold mb-4 flex items-center gap-2"><Users className="h-4 w-4"/> Turnos Abiertos en Vivo</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-xl bg-muted/20">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold">Recepción Principal (Día)</p>
                      <p className="text-[11px] text-muted-foreground">Abierta por: Sara Gomez a las 06:00 AM</p>
                    </div>
                    <span className="bg-green-500/15 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Operando</span>
                  </div>
                  <div className="flex justify-between text-[13px] border-t pt-2 mt-2">
                     <span className="text-muted-foreground">Saldo Teórico:</span>
                     <span className="font-bold">$4,500,000</span>
                  </div>
                </div>
                <div className="p-4 border rounded-xl bg-muted/20">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold">Restaurante POS</p>
                      <p className="text-[11px] text-muted-foreground">Abierta por: Chef Gordon a las 11:30 AM</p>
                    </div>
                    <span className="bg-green-500/15 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">Operando</span>
                  </div>
                  <div className="flex justify-between text-[13px] border-t pt-2 mt-2">
                     <span className="text-muted-foreground">Saldo Teórico:</span>
                     <span className="font-bold">$3,950,000</span>
                  </div>
                </div>
              </div>
            </GlassCard>
          </div>
        </ScrollArea>
      </DashboardLayout>
    );
  }

  // Rent / Cashier Logic Normal
  const handleOpenSession = () => {
    const amount = Number(tempAmount);
    if (amount < 0) {
      toast.error("El monto no puede ser negativo"); return;
    }
    setBaseAmount(amount); setSessionStartDate(new Date());
    setTransactions([]); setStatus("abierta");
    setOpenDialog("none"); setTempAmount("");
    toast.success("Turno abierto");
  };

  const handleRegisterMovement = (type: "ingreso" | "egreso") => {
    const amount = Number(tempAmount);
    if (!amount || amount <= 0 || !tempConcept) {
      toast.error("Ingresa un monto válido y un concepto"); return;
    }
    const newTx: CashTransaction = {
      id: Math.random().toString(36).substring(7),
      type, amount, concept: tempConcept, method: tempMethod, date: new Date()
    };
    setTransactions(prev => [newTx, ...prev]);
    setOpenDialog("none"); setTempAmount(""); setTempConcept("");
    toast.success(`${type} registrado correctamente`);
    if (type === "ingreso") {
      setInvoiceTx(newTx);
      setShowInvoice(true);
    }
  };

  const handleCloseSession = () => {
    setStatus("cerrada"); setBaseAmount(0); setSessionStartDate(null);
    setTransactions([]); setOpenDialog("none"); setPhysicalCash("");
    setShowConfirmClose(false);
    if (discrepancy !== 0) {
      toast.warning("Sesión cerrada con descuadre", { description: `Diferencia reportada.`});
    } else {
      toast.success("Caja cuadrada perfectamente. Turno cerrado.");
    }
  };

  return (
    <DashboardLayout>
      <ScrollArea className="h-full pr-3 pb-8">
        <div className="space-y-6 max-w-6xl mx-auto">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Caja Operativa</h1>
            <p className="text-muted-foreground text-[13px] mt-0.5">Control del turno y facturación de la recepción.</p>
          </div>

          {status === "cerrada" ? (
            <div className="h-[60vh] flex items-center justify-center">
              <GlassCard className="max-w-md w-full p-8 flex flex-col items-center text-center space-y-4">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-2">
                  <Wallet className="h-8 w-8 text-muted-foreground" />
                </div>
                <h2 className="text-xl font-semibold">Caja Cerrada</h2>
                <p className="text-[13px] text-muted-foreground">Responsabilidad transferida a tu turno, abre caja para funcionar.</p>
                <Button className="w-full mt-4 ios-pill h-10" onClick={() => setOpenDialog("abrir")}>
                  <Calculator className="mr-2 h-4 w-4" /> Abrir Caja
                </Button>
              </GlassCard>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
              <div className="lg:col-span-1 space-y-6">
                <GlassCard className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[14px] font-semibold flex items-center gap-2">
                      <Wallet className="h-4 w-4 text-primary" /> Posición Actual
                    </h3>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    <Button variant="outline" className="h-16 flex flex-col gap-1.5 border-green-500/30 text-green-700" onClick={() => setOpenDialog("ingreso")}>
                      <ArrowUpRight className="h-4 w-4" /> <span className="text-[11px]">Ingreso Venta</span>
                    </Button>
                    <Button variant="outline" className="h-16 flex flex-col gap-1.5 border-red-500/30 text-red-700" onClick={() => setOpenDialog("egreso")}>
                      <ArrowDownRight className="h-4 w-4" /> <span className="text-[11px]">Egreso Gasto</span>
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-[13px]">
                      <span className="text-muted-foreground">Base Inicial</span>
                      <span className="font-medium">{baseAmount.toLocaleString('es-CO')}</span>
                    </div>
                    <div className="flex justify-between items-center text-[13px] text-green-600">
                      <span>Ingresos</span>
                      <span>+{totalIngresos.toLocaleString('es-CO')}</span>
                    </div>
                    <div className="flex justify-between items-center text-[13px] text-red-600">
                      <span>Egresos</span>
                      <span>-{totalEgresos.toLocaleString('es-CO')}</span>
                    </div>
                    <div className="h-px bg-border my-2" />
                    <div className="flex justify-between items-center">
                      <span className="text-[14px] font-bold">Total Esperado</span>
                      <span className="text-[16px] font-bold text-primary">{theoreticalBalance.toLocaleString('es-CO')}</span>
                    </div>
                  </div>
                  <Button className="w-full mt-6" variant="secondary" onClick={() => setOpenDialog("arqueo")}>
                    Arqueo y Cierre
                  </Button>
                </GlassCard>
              </div>

              <div className="lg:col-span-2">
                <GlassCard className="h-full flex flex-col">
                  <div className="flex items-center gap-2 mb-4 px-1">
                    <History className="h-4 w-4 text-muted-foreground" />
                    <h3 className="text-[14px] font-semibold">Historial de Turno</h3>
                  </div>
                  {transactions.length === 0 ? (
                    <div className="flex-1 flex flex-col justify-center pb-10 opacity-60">
                      <EmptyState
                        icon={History}
                        title="Sin movimientos"
                        description="Aún no hay transacciones en este turno."
                        variant="sm"
                        color="muted"
                      />
                    </div>
                  ) : (
                    <ScrollArea className="flex-1 pr-3 -mr-3" style={{ maxHeight: "calc(100vh - 240px)" }}>
                      <div className="space-y-2.5">
                        {transactions.map(t => (
                          <div key={t.id} className="flex items-center justify-between p-3 rounded-xl border border-border/40">
                             <div>
                                <p className="text-[13px] font-medium">{t.concept}</p>
                                <p className="text-[11px] text-muted-foreground uppercase">{t.method}</p>
                             </div>
                             <span className={t.type === "ingreso" ? "text-green-600 font-bold" : "text-red-600 font-bold"}>
                               {t.type === "ingreso" ? "+" : "-"}{t.amount.toLocaleString('es-CO')}
                             </span>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  )}
                </GlassCard>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* ALL REQUIRED DIALOGS INCLUDED FOR OPERATIONAL STATE */}
      <Dialog open={openDialog === "abrir"} onOpenChange={(val) => !val && setOpenDialog("none")}>
        <DialogContent><DialogHeader><DialogTitle>Apertura</DialogTitle></DialogHeader>
          <div className="space-y-1.5">
            <Label className="text-[12px]">Fondo de Caja (Efectivo Base) *</Label>
            <Input type="number" placeholder="Ej. 100000" value={tempAmount} onChange={(e) => setTempAmount(e.target.value)} min="0" />
          </div>
          <DialogFooter><Button onClick={handleOpenSession}>Abrir Caja</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={openDialog === "ingreso" || openDialog === "egreso"} onOpenChange={(val) => !val && setOpenDialog("none")}>
        <DialogContent><DialogHeader><DialogTitle>{openDialog === "ingreso" ? "Ingreso" : "Egreso"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-[12px]">Monto *</Label>
              <Input type="number" placeholder="Ej. 50000" value={tempAmount} onChange={(e) => setTempAmount(e.target.value)} min="1" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[12px]">Concepto *</Label>
              <Input placeholder="Ej. Pago Reserva, Cobro Lavandería" value={tempConcept} onChange={(e) => setTempConcept(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[12px]">Método de Pago *</Label>
              <Select value={tempMethod} onValueChange={(v) => setTempMethod(v as "efectivo" | "tarjeta")}>
                <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                <SelectContent><SelectItem value="efectivo">Efectivo</SelectItem><SelectItem value="tarjeta">Tarjeta/Datafono</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button onClick={() => handleRegisterMovement(openDialog as "ingreso" | "egreso")}>Registrar</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={openDialog === "arqueo"} onOpenChange={(val) => !val && setOpenDialog("none")}>
        <DialogContent><DialogHeader><DialogTitle>Cierre de Turno</DialogTitle></DialogHeader>
           <Input type="number" placeholder="DINERO FÍSICO CONTADO" value={physicalCash} onChange={(e) => setPhysicalCash(e.target.value)} />
           <p className="text-xs text-muted-foreground">Sistema: {theoreticalBalance.toLocaleString('es-CO')}</p>
           <DialogFooter><Button variant="secondary" onClick={() => setShowConfirmClose(true)}>Cerrar Caja Oficial</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      <ConfirmDialog
        open={showConfirmClose}
        onOpenChange={setShowConfirmClose}
        title={discrepancy !== 0 ? "¡Atención! Descuadre Detectado" : "¿Confirmar Cierre?"}
        description={discrepancy !== 0 
          ? `Hay una diferencia de ${discrepancy.toLocaleString('es-CO')} respecto al sistema. Este cierre quedará registrado con alerta.` 
          : "La caja está cuadrada perfectamente. ¿Estás seguro de cerrar el turno?"}
        confirmLabel="Sí, cerrar turno"
        variant={discrepancy !== 0 ? "destructive" : "success"}
        onConfirm={handleCloseSession}
      />
      <Dialog open={showInvoice} onOpenChange={setShowInvoice}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden bg-transparent border-none shadow-none">
          {invoiceTx && <FintechReceipt invoiceNumber={`FE-${invoiceTx.id}`} items={[{concept: invoiceTx.concept, subtotal: invoiceTx.amount}]} subtotal={invoiceTx.amount} total={invoiceTx.amount} onAcknowledge={() => setShowInvoice(false)} />}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};
export default Cashier;
