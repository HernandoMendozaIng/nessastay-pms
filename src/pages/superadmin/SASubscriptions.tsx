// ============================================================
// NessaStay PMS — Super Admin: Subscriptions + Pricing Engine
// ============================================================

import { useState, useMemo, useEffect } from "react";
import { SuperAdminLayout } from "@/components/SuperAdminLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Tenant, Subscription, FiscalData } from "@/lib/types/auth";
import { MOCK_SUBSCRIPTIONS, MOCK_TENANTS, MOCK_PROPERTIES } from "@/services/tenants.service";
import {
  calculateSubscriptionCost,
  calculateSupportCost,
  BillingCycle,
  BILLING_CYCLE_LABELS,
  BASE_ROOMS,
  SUPPORT_BASE_COST,
  SUPPORT_PER_ROOM,
  PricingConfig,
} from "@/lib/services/pricing-engine";
import { CreditCard, Calculator, BedDouble, Building2, Headphones, Receipt, CheckCircle2, Download } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { FintechReceipt } from "@/components/FintechReceipt";

const SASubscriptions = () => {
  // Local state for subscriptions to allow toggling statuses
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  
  useEffect(() => {
    // Clone to allow local state mutations
    setSubscriptions([...MOCK_SUBSCRIPTIONS]);
  }, []);

  // Pricing calculator state
  const [calcRooms, setCalcRooms] = useState(15);
  const [calcBranches, setCalcBranches] = useState(1);
  const [extraBranchesSizes, setExtraBranchesSizes] = useState<number[]>([]);
  const [calcPremiumSupport, setCalcPremiumSupport] = useState(false);
  const [calcBillingCycle, setCalcBillingCycle] = useState<BillingCycle>("monthly");
  
  // Custom discount state
  const [customDiscountName, setCustomDiscountName] = useState("");
  const [customDiscountPercent, setCustomDiscountPercent] = useState<number>(0);

  // Onboarding modales
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  
  // Adjustment Invoice Modal
  const [showAdjustmentInvoice, setShowAdjustmentInvoice] = useState(false);
  const [pendingAdjustmentParams, setPendingAdjustmentParams] = useState<{
    subId: string;
    newCycle: BillingCycle;
    pricing: ReturnType<typeof calculateSubscriptionCost>;
    subscriptionDetails: string;
    fiscalData?: FiscalData;
    tenantName: string;
  } | null>(null);

  // Fiscal / Tenant Data
  const [fiscalName, setFiscalName] = useState("");
  const [adminFirst, setAdminFirst] = useState("");
  const [adminLast, setAdminLast] = useState("");
  const [adminDocStr, setAdminDocStr] = useState("");
  const [fiscalNit, setFiscalNit] = useState("");
  const [fiscalEmail, setFiscalEmail] = useState("");

  const pricingResult = useMemo(() => {
    const config: PricingConfig = {
      totalRooms: calcRooms,
      totalBranches: calcBranches,
      extraBranchesSizes: extraBranchesSizes,
      premiumSupport: calcPremiumSupport,
      billingCycle: calcBillingCycle,
      customDiscountName: customDiscountName.trim() || undefined,
      customDiscountPercent: customDiscountPercent > 0 ? customDiscountPercent / 100 : undefined,
    };
    return calculateSubscriptionCost(config);
  }, [calcRooms, calcBranches, extraBranchesSizes, calcPremiumSupport, calcBillingCycle, customDiscountName, customDiscountPercent]);

  // Handlers
  const handleTogglePaymentStatus = (subId: string) => {
    setSubscriptions(prev => prev.map(sub => {
      if (sub.id === subId) {
        const newPaymentStatus = sub.paymentStatus === "Pagado" ? "Pendiente de Pago" : "Pagado";
        if (newPaymentStatus === "Pagado") {
          toast.success("Pago registrado exitosamente");
        } else {
          toast.info("Marcado como pendiente de pago");
        }
        return { ...sub, paymentStatus: newPaymentStatus };
      }
      return sub;
    }));
  };

  const handleChangeCycleRequest = (subId: string, newCycle: BillingCycle) => {
    const sub = subscriptions.find(s => s.id === subId);
    if (!sub) return;

    if (sub.billingCycle === newCycle) return;

    const tenant = MOCK_TENANTS.find(t => t.id === sub.tenantId);

    // Calculate adjustment cost
    const newConfig: PricingConfig = {
      totalRooms: sub.maxRooms,
      totalBranches: sub.maxBranches,
      extraBranchesSizes: sub.extraBranchesSizes || [],
      premiumSupport: sub.addons.premiumSupport,
      billingCycle: newCycle,
      customDiscountName: sub.customDiscountName,
      customDiscountPercent: sub.customDiscountPercent,
    };
    const newPricing = calculateSubscriptionCost(newConfig);

    setPendingAdjustmentParams({
      subId,
      newCycle,
      pricing: newPricing,
      subscriptionDetails: sub.subscriptionDetails,
      fiscalData: sub.fiscalData,
      tenantName: tenant?.name || "Empresa Desconocida"
    });
    
    setShowAdjustmentInvoice(true);
  };

  const confirmAdjustmentPayment = () => {
    if (!pendingAdjustmentParams) return;
    
    setSubscriptions(prev => prev.map(sub => {
      if (sub.id === pendingAdjustmentParams.subId) {
        return { 
          ...sub, 
          billingCycle: pendingAdjustmentParams.newCycle,
          priceMonthly: pendingAdjustmentParams.pricing.totalMonthly
        };
      }
      return sub;
    }));

    toast.success("Ciclo actualizado. Factura de ajuste procesada.");
    setShowAdjustmentInvoice(false);
    setPendingAdjustmentParams(null);
  };

  return (
    <SuperAdminLayout>
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Suscripciones</h1>
            <p className="text-muted-foreground text-[13px] mt-0.5">
              Estado de pagos y calculadora de precios del SaaS
            </p>
          </div>

          {/* ── PRICING ENGINE CALCULATOR ── */}
          <GlassCard className="border-primary/20">
            <div className="flex items-center gap-2 mb-5">
              <Calculator className="h-5 w-5 text-primary" />
              <h2 className="text-[16px] font-semibold">Motor de Precios — Calculadora SaaS</h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left: Configuration */}
              <div className="space-y-6">
                {/* Rooms slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-[12px] flex items-center gap-1.5">
                      <BedDouble className="h-3.5 w-3.5" /> Habitaciones
                    </Label>
                    <span className="text-[14px] font-bold text-primary">{calcRooms}</span>
                  </div>
                  <Slider
                    value={[calcRooms]}
                    onValueChange={(v) => setCalcRooms(v[0])}
                    min={1}
                    max={100}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>1</span>
                    <span className="text-primary font-medium">{BASE_ROOMS} incluidas en base</span>
                    <span>100</span>
                  </div>
                </div>

                {/* Branches slider */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-[12px] flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5" /> Sedes
                    </Label>
                    <span className="text-[14px] font-bold text-primary">{calcBranches}</span>
                  </div>
                  <Slider
                    value={[calcBranches]}
                    onValueChange={(v) => {
                      const newCount = v[0];
                      setCalcBranches(newCount);
                      setExtraBranchesSizes(prev => {
                        const newSizes = [...prev];
                        while(newSizes.length < newCount - 1) newSizes.push(0);
                        return newSizes.slice(0, Math.max(0, newCount - 1));
                      });
                    }}
                    min={1}
                    max={10}
                    step={1}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-2">
                    <span>1 (incluida)</span>
                    <span>10</span>
                  </div>
                  
                  {calcBranches > 1 && (
                    <div className="pl-3 border-l-2 border-border/40 space-y-2 mt-2">
                      <p className="text-[10px] text-muted-foreground uppercase font-semibold">Habitaciones por sede adicional</p>
                      {Array.from({ length: calcBranches - 1 }).map((_, i) => (
                        <div key={i} className="flex items-center justify-between gap-3">
                          <Label className="text-[11px]">Sede {i + 2}</Label>
                          <div className="flex items-center gap-2">
                            <Input 
                              type="number"
                              min={0}
                              className="h-7 w-20 text-[12px] text-right"
                              value={extraBranchesSizes[i] || 0}
                              onChange={(e) => {
                                const val = parseInt(e.target.value) || 0;
                                setExtraBranchesSizes(prev => {
                                  const next = [...prev];
                                  next[i] = val;
                                  return next;
                                });
                              }}
                            />
                            <span className="text-[10px] text-muted-foreground">habs</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Premium support toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl border border-border/40">
                  <div className="flex items-center gap-2">
                    <Headphones className="h-4 w-4 text-purple-500" />
                    <div>
                      <p className="text-[12px] font-medium">Soporte Premium 24/7</p>
                      <p className="text-[10px] text-muted-foreground">
                        ${calculateSupportCost(calcRooms).toLocaleString("es-CO")} COP/mes
                        <span className="text-[9px] ml-1 opacity-70">
                          (${SUPPORT_BASE_COST.toLocaleString("es-CO")} base + {calcRooms} hab × ${SUPPORT_PER_ROOM.toLocaleString("es-CO")})
                        </span>
                      </p>
                    </div>
                  </div>
                  <Switch checked={calcPremiumSupport} onCheckedChange={setCalcPremiumSupport} />
                </div>

                {/* Billing cycle & custom discount */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[12px] flex items-center gap-1.5">
                      <Receipt className="h-3.5 w-3.5" /> Ciclo
                    </Label>
                    <Select value={calcBillingCycle} onValueChange={(v) => setCalcBillingCycle(v as BillingCycle)}>
                      <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {(Object.entries(BILLING_CYCLE_LABELS) as [BillingCycle, string][]).map(([k, v]) => (
                          <SelectItem key={k} value={k}>{v}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                     <Label className="text-[12px]">Bono %</Label>
                     <div className="relative">
                      <Input 
                        type="number"
                        min="0"
                        max="100"
                        placeholder="0"
                        className="h-9 w-full pr-6 text-[12px] text-right"
                        value={customDiscountPercent || ""}
                        onChange={(e) => setCustomDiscountPercent(Number(e.target.value))}
                      />
                      <span className="absolute right-2.5 top-2.5 text-[12px] text-muted-foreground">%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Results */}
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-3">
                    Desglose de costos
                  </p>
                  <div className="space-y-2">
                    {pricingResult.breakdown.map((item, i) => (
                      <div key={i} className="flex items-center justify-between text-[12px]">
                        <span className="text-muted-foreground">{item.concept}</span>
                        <span className="font-medium">${item.subtotal.toLocaleString("es-CO")}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border/40 mt-3 pt-3 space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="text-muted-foreground">Subtotal mensual:</span>
                      <span className="font-semibold">${pricingResult.totalMonthly.toLocaleString("es-CO")} COP</span>
                    </div>
                    {pricingResult.discountPercent > 0 && (
                      <div className="flex items-center justify-between text-[12px] text-green-600">
                        <span>Descuento ({BILLING_CYCLE_LABELS[pricingResult.billingCycle]} -{pricingResult.discountPercent * 100}%):</span>
                        <span>-${pricingResult.discountAmount.toLocaleString("es-CO")}</span>
                      </div>
                    )}
                    {(pricingResult.customDiscountAmount || 0) > 0 && (
                      <div className="flex items-center justify-between text-[12px] text-orange-500">
                        <span>Bono Adicional (-{customDiscountPercent}%):</span>
                        <span>-${pricingResult.customDiscountAmount?.toLocaleString("es-CO")}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Final amounts */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-muted/30 border border-border/30 text-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Mensual</p>
                    <p className="text-[20px] font-bold mt-1">
                      ${pricingResult.totalWithDiscount.toLocaleString("es-CO")}
                    </p>
                    <p className="text-[10px] text-muted-foreground">COP/mes</p>
                  </div>
                  <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-center">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      {BILLING_CYCLE_LABELS[pricingResult.billingCycle]} ({pricingResult.billingMonths} meses)
                    </p>
                    <p className="text-[20px] font-bold mt-1 text-primary">
                      ${pricingResult.totalPeriod.toLocaleString("es-CO")}
                    </p>
                    <p className="text-[10px] text-muted-foreground">COP total</p>
                  </div>
                </div>

                <p className="text-[11px] text-muted-foreground text-center">
                  ≈ USD ${Math.round(pricingResult.totalWithDiscount / 4000).toLocaleString()}/mes
                  (tasa ref. $4.000 COP/USD)
                </p>
                <Button 
                  className="w-full h-11 text-[14px] shadow-lg shadow-primary/20"
                  onClick={() => setShowConfirmModal(true)}
                >
                  Confirmar Suscripción
                </Button>
              </div>
            </div>
          </GlassCard>

          {/* ── SUBSCRIPTIONS TABLE ── */}
          <GlassCard>
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="h-4 w-4 text-purple-500" />
              <h3 className="text-[14px] font-semibold">Suscripciones Activas</h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Empresa</th>
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Plan</th>
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Estado General</th>
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium hidden sm:table-cell">Ciclo (Cambiar)</th>
                    <th className="text-right py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">Estado de Pago</th>
                  </tr>
                </thead>
                <tbody>
                  {subscriptions.map((sub) => {
                    const tenant = MOCK_TENANTS.find((t) => t.id === sub.tenantId);
                    const props = MOCK_PROPERTIES.filter((p) => p.tenantId === sub.tenantId);
                    const totalRooms = props.reduce((sum, p) => sum + p.roomCount, 0);

                    return (
                      <tr key={sub.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-3">
                          <p className="font-medium">{tenant?.name || "—"}</p>
                          <p className="text-[10px] text-muted-foreground">{props.length} sede(s) · {totalRooms} hab.</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className="bg-purple-500/10 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-full text-[11px] font-medium">
                            {sub.subscriptionDetails || "Suscripción Dinámica"}
                          </span>
                          <p className="text-[11px] text-muted-foreground mt-1">${sub.priceMonthly.toLocaleString("es-CO")} COP / mes</p>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${
                              sub.status === "active"
                                ? "bg-green-500/15 text-green-600"
                                : sub.status === "past_due"
                                ? "bg-amber-500/15 text-amber-600"
                                : "bg-red-500/15 text-red-600"
                            }`}
                          >
                            {sub.status === "active" ? "✓ Activa" : sub.status === "past_due" ? "⚠ Vencida" : "✕ Cancelada"}
                          </span>
                        </td>
                        <td className="py-3 px-3 hidden sm:table-cell">
                          <Select 
                            value={sub.billingCycle} 
                            onValueChange={(v) => handleChangeCycleRequest(sub.id, v as BillingCycle)}
                          >
                            <SelectTrigger className="h-7 text-[11px] w-[130px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {(Object.entries(BILLING_CYCLE_LABELS) as [BillingCycle, string][]).map(([k, v]) => (
                                <SelectItem key={k} value={k} className="text-[11px]">{v}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="py-3 px-3 text-right">
                           <Button
                              variant="outline"
                              size="sm"
                              className={`h-7 px-2 text-[11px] gap-1.5 border ${
                                sub.paymentStatus === "Pagado" 
                                  ? "border-green-500/30 text-green-600 hover:bg-green-500/10" 
                                  : "border-amber-500/30 text-amber-600 hover:bg-amber-500/10"
                              }`}
                              onClick={() => handleTogglePaymentStatus(sub.id)}
                           >
                              {sub.paymentStatus === "Pagado" ? <CheckCircle2 className="h-3.5 w-3.5" /> : (
                                <span className="relative flex h-2 w-2 mr-0.5">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                                </span>
                              )}
                              {sub.paymentStatus}
                           </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </div>
      </ScrollArea>

      {/* ── MODAL PASO 2: Confirmación y Fiscal ── */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Nueva Empresa / Franquicia</DialogTitle>
            <DialogDescription>
              Se creará la cuenta administrativa con una suscripción Dinámica de {calcRooms} hab.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="space-y-1.5">
              <Label className="text-[12px]">Nombre de Empresa u Hotel *</Label>
              <Input value={fiscalName} onChange={e => setFiscalName(e.target.value)} placeholder="Ej. Hoteles del Centro S.A.S" className="h-9" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[12px]">NIT / RUT *</Label>
                <Input value={fiscalNit} onChange={e => setFiscalNit(e.target.value)} placeholder="900.123.456-7" className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[12px]">Email de Facturación *</Label>
                <Input type="email" value={fiscalEmail} onChange={e => setFiscalEmail(e.target.value)} placeholder="conta@hotel.com" className="h-9" />
              </div>
            </div>
            
            <div className="border-t border-border/40 mt-3 pt-3">
              <p className="text-[12px] font-medium mb-3">Datos del Super-Admin del Hotel</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-[12px]">Nombres *</Label>
                  <Input value={adminFirst} onChange={e => setAdminFirst(e.target.value)} placeholder="Juan" className="h-9" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[12px]">Apellidos *</Label>
                  <Input value={adminLast} onChange={e => setAdminLast(e.target.value)} placeholder="Pérez" className="h-9" />
                </div>
              </div>
              <div className="space-y-1.5 mt-3">
                <Label className="text-[12px]">Número de Documento *</Label>
                <Input value={adminDocStr} onChange={e => setAdminDocStr(e.target.value)} placeholder="12345678" className="h-9" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmModal(false)}>Cancelar</Button>
            <Button onClick={() => {
              if(!fiscalName || !fiscalNit || !fiscalEmail || !adminFirst || !adminLast || !adminDocStr) {
                toast.error("Por favor completa todos los campos del formulario");
                return;
              }
              const newTenantId = `t${Date.now()}`;
              MOCK_TENANTS.push({
                id: newTenantId,
                name: fiscalName,
                slug: fiscalName.toLowerCase().replace(/\s+/g, '-'),
                plan: "dynamic",
                createdAt: new Date(),
                active: true,
                adminContact: {
                  firstName: adminFirst,
                  lastName: adminLast,
                  docNumber: adminDocStr,
                }
              });
              
              const newSub: Subscription = {
                id: `sub${Date.now()}`,
                tenantId: newTenantId,
                plan: "dynamic",
                priceMonthly: pricingResult.totalMonthly,
                status: "active",
                paymentStatus: "Pendiente de Pago",
                currentPeriodStart: new Date(),
                currentPeriodEnd: new Date(new Date().setMonth(new Date().getMonth() + pricingResult.billingMonths)),
                billingCycle: pricingResult.billingCycle,
                addons: { premiumSupport: calcPremiumSupport },
                maxRooms: calcRooms,
                maxBranches: calcBranches,
                extraBranchesSizes: extraBranchesSizes,
                customDiscountName: pricingResult.customDiscountName,
                customDiscountPercent: customDiscountPercent > 0 ? (customDiscountPercent / 100) : undefined,
                subscriptionDetails: `Suscripción Dinámica: ${calcBranches} Sedes, ${calcRooms} Habs.`,
                fiscalData: { nit: fiscalNit, email: fiscalEmail }
              };
              
              MOCK_SUBSCRIPTIONS.push(newSub);
              setSubscriptions(prev => [newSub, ...prev]);

              setShowConfirmModal(false);
              setShowInvoiceModal(true);
            }}>
              Emitir Factura y Crear Empresa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── MODAL PASO 3: FACTURA DIGITAL (NUEVO DISEÑO FINTECH) ── */}
      <Dialog open={showInvoiceModal} onOpenChange={setShowInvoiceModal}>
        <DialogContent className="sm:max-w-md border-transparent bg-transparent p-0 shadow-none overflow-hidden">
             <FintechReceipt
                invoiceNumber={Date.now().toString().slice(-6)}
                fiscalName={fiscalName || "Empresa Sin Configurar"}
                fiscalNit={fiscalNit || "----"}
                fiscalEmail={fiscalEmail || "----"}
                items={pricingResult.breakdown}
                subtotal={pricingResult.totalMonthly}
                discountAmount={pricingResult.discountAmount}
                customDiscountAmount={pricingResult.customDiscountAmount}
                customDiscountPercent={customDiscountPercent}
                total={pricingResult.totalPeriod}
                billingCycle={pricingResult.billingCycle}
                billingMonths={pricingResult.billingMonths}
                status="Pendiente de Pago"
                onAcknowledge={() => {
                   toast.success("Empresa y factura creadas exitosamente");
                   setShowInvoiceModal(false);
                   setFiscalName(""); setFiscalNit(""); setFiscalEmail(""); setAdminFirst(""); setAdminLast(""); setAdminDocStr("");
                }}
             />
        </DialogContent>
      </Dialog>

      {/* ── MODAL AJUSTE POR CAMBIO DE CICLO ── */}
      <Dialog open={showAdjustmentInvoice} onOpenChange={setShowAdjustmentInvoice}>
        <DialogContent className="sm:max-w-md border-transparent bg-transparent p-0 shadow-none overflow-hidden">
          {pendingAdjustmentParams && (
             <FintechReceipt
                invoiceNumber={`AJ-${Date.now().toString().slice(-6)}`}
                fiscalName={pendingAdjustmentParams.tenantName}
                fiscalNit={pendingAdjustmentParams.fiscalData?.nit || "----"}
                fiscalEmail={pendingAdjustmentParams.fiscalData?.email || "----"}
                items={[
                  ...pendingAdjustmentParams.pricing.breakdown,
                  { concept: `Ajuste cambio de ciclo a ${BILLING_CYCLE_LABELS[pendingAdjustmentParams.newCycle]}`, subtotal: 0 }
                ]}
                subtotal={pendingAdjustmentParams.pricing.totalMonthly}
                discountAmount={pendingAdjustmentParams.pricing.discountAmount}
                customDiscountAmount={pendingAdjustmentParams.pricing.customDiscountAmount}
                customDiscountPercent={0}
                total={pendingAdjustmentParams.pricing.totalPeriod}
                billingCycle={pendingAdjustmentParams.newCycle}
                billingMonths={pendingAdjustmentParams.pricing.billingMonths}
                status="Pendiente de Pago" // The adjustment assumes pending payment until manually settled
                onAcknowledge={() => confirmAdjustmentPayment()}
             />
          )}
        </DialogContent>
      </Dialog>
    </SuperAdminLayout>
  );
};

export default SASubscriptions;
