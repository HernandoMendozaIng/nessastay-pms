import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminProperties from "./admin/AdminProperties";
import AdminRooms from "./admin/AdminRooms";
import AdminRates from "./admin/AdminRates";
import AdminUsers from "./admin/AdminUsers";
import AdminDocuments from "./admin/AdminDocuments";
import AdminInvoicing from "./admin/AdminInvoicing";
import { Building2, BedDouble, Tag, Users, FileText, Palette, ScrollText, Receipt, SlidersHorizontal } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_SUBSCRIPTIONS } from "@/services/tenants.service";
import { BILLING_CYCLE_LABELS } from "@/lib/services/pricing-engine";
import { useTheme } from "@/components/ThemeProvider";
import { useSettings, CURRENCY_OPTIONS, TIMEZONE_OPTIONS } from "@/hooks/useSettings";
import { GlassCard } from "@/components/GlassCard";

const SettingsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings, updateSettings } = useSettings();
  const defaultTab = searchParams.get("tab") || settings.defaultTab;
  const [activeTab, setActiveTab] = useState(defaultTab);
  const { session, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  // Read-only subscription data
  const subscription = MOCK_SUBSCRIPTIONS.find(s => s.tenantId === session?.tenant.id);

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab && tab !== activeTab) {
      setActiveTab(tab);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setSearchParams({ tab: value });
    updateSettings({ defaultTab: value });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Configuración del SaaS</h1>
          <p className="text-muted-foreground text-[13px] mt-0.5">Gestión centralizada de recursos, roles y cuenta</p>
        </div>

        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <div className="bg-background sticky top-0 z-10 pb-4 border-b border-border/40 mb-6">
             <TabsList className="w-full justify-start h-auto p-1 bg-muted/40 overflow-x-auto flex-nowrap hide-scrollbar rounded-xl border border-border/50">
               <TabsTrigger value="properties" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <Building2 className="h-4 w-4" /> Sedes
               </TabsTrigger>
               <TabsTrigger value="rooms" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <BedDouble className="h-4 w-4" /> Habitaciones
               </TabsTrigger>
               <TabsTrigger value="rates" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <Tag className="h-4 w-4" /> Tarifas
               </TabsTrigger>
               <TabsTrigger value="users" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <Users className="h-4 w-4" /> Usuarios
               </TabsTrigger>
               <TabsTrigger value="documents" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <FileText className="h-4 w-4" /> Documentos
               </TabsTrigger>
               <TabsTrigger value="invoicing" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <Receipt className="h-4 w-4" /> Facturación
               </TabsTrigger>
               <TabsTrigger value="preferences" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <SlidersHorizontal className="h-4 w-4" /> Preferencias
               </TabsTrigger>
               <TabsTrigger value="theming" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <Palette className="h-4 w-4" /> Personalización
               </TabsTrigger>
               <TabsTrigger value="subscription" className="gap-2 text-[12px] py-2 px-4 rounded-lg data-[state=active]:bg-background data-[state=active]:text-primary data-[state=active]:shadow-sm">
                 <ScrollText className="h-4 w-4" /> Mi Suscripción
               </TabsTrigger>
             </TabsList>
          </div>

          <TabsContent value="properties" className="mt-0 outline-none">
            <AdminProperties />
          </TabsContent>
          
          <TabsContent value="rooms" className="mt-0 outline-none">
            <AdminRooms />
          </TabsContent>
          
          <TabsContent value="rates" className="mt-0 outline-none">
            <AdminRates />
          </TabsContent>
          
          <TabsContent value="users" className="mt-0 outline-none">
            <AdminUsers />
          </TabsContent>
          
          <TabsContent value="documents" className="mt-0 outline-none">
            <AdminDocuments />
          </TabsContent>

          <TabsContent value="invoicing" className="mt-0 outline-none">
            <AdminInvoicing />
          </TabsContent>

          {/* ── FASE 2 ITEM-3: Pestaña de Preferencias Hoteleras ── */}
          <TabsContent value="preferences" className="mt-0 outline-none">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">
              
              {/* Bloque 1: Región y formato */}
              <GlassCard className="space-y-5">
                <div>
                  <h2 className="text-[15px] font-semibold">Región e Idioma</h2>
                  <p className="text-[12px] text-muted-foreground mt-0.5">Configuración regional del establecimiento</p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-[12px]">Moneda Principal</Label>
                    <Select
                      value={settings.currency}
                      onValueChange={(v) => {
                        const opt = CURRENCY_OPTIONS.find(o => o.value === v);
                        updateSettings({ currency: v as typeof settings.currency, currencySymbol: opt?.symbol || "$" });
                      }}
                    >
                      <SelectTrigger className="h-9 text-[13px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRENCY_OPTIONS.map(o => (
                          <SelectItem key={o.value} value={o.value} className="text-[13px]">
                            {o.symbol} — {o.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[12px]">Zona Horaria</Label>
                    <Select
                      value={settings.timezone}
                      onValueChange={(v) => updateSettings({ timezone: v })}
                    >
                      <SelectTrigger className="h-9 text-[13px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TIMEZONE_OPTIONS.map(tz => (
                          <SelectItem key={tz} value={tz} className="text-[13px]">{tz}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[12px]">Formato de Fecha</Label>
                    <Select
                      value={settings.dateFormat}
                      onValueChange={(v) => updateSettings({ dateFormat: v as typeof settings.dateFormat })}
                    >
                      <SelectTrigger className="h-9 text-[13px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DD/MM/YYYY" className="text-[13px]">DD/MM/YYYY (Día primero)</SelectItem>
                        <SelectItem value="MM/DD/YYYY" className="text-[13px]">MM/DD/YYYY (Mes primero)</SelectItem>
                        <SelectItem value="YYYY-MM-DD" className="text-[13px]">YYYY-MM-DD (ISO 8601)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </GlassCard>

              {/* Bloque 2: Horarios de hotel */}
              <GlassCard className="space-y-5">
                <div>
                  <h2 className="text-[15px] font-semibold">Horarios Operativos</h2>
                  <p className="text-[12px] text-muted-foreground mt-0.5">Check-in / check-out y operaciones de cocina</p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-[12px]">Hora de Check-in</Label>
                      <Input
                        type="time"
                        value={settings.checkInTime}
                        onChange={(e) => updateSettings({ checkInTime: e.target.value })}
                        className="h-9 text-[13px]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[12px]">Hora de Check-out</Label>
                      <Input
                        type="time"
                        value={settings.checkOutTime}
                        onChange={(e) => updateSettings({ checkOutTime: e.target.value })}
                        className="h-9 text-[13px]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[12px]">Auto-refresco KDS Cocina (segundos)</Label>
                    <Input
                      type="number"
                      min={10}
                      max={300}
                      value={settings.kitchenAutoRefreshSec}
                      onChange={(e) => updateSettings({ kitchenAutoRefreshSec: parseInt(e.target.value) || 30 })}
                      className="h-9 text-[13px]"
                    />
                    <p className="text-[11px] text-muted-foreground">La pantalla de cocina se actualiza cada {settings.kitchenAutoRefreshSec}s</p>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/40">
                    <div>
                      <p className="text-[13px] font-medium">Confirmar Check-out</p>
                      <p className="text-[11px] text-muted-foreground">Pedir confirmación antes de procesar una salida</p>
                    </div>
                    <Switch
                      checked={settings.requireCheckoutConfirm}
                      onCheckedChange={(v) => updateSettings({ requireCheckoutConfirm: v })}
                    />
                  </div>
                </div>
              </GlassCard>

              {/* Bloque 3: Notificaciones */}
              <GlassCard className="space-y-5">
                <div>
                  <h2 className="text-[15px] font-semibold">Notificaciones del Sistema</h2>
                  <p className="text-[12px] text-muted-foreground mt-0.5">Alertas en tiempo real dentro de la plataforma</p>
                </div>

                <div className="space-y-2">
                  {[
                    { key: "notifyOnNewReservation", label: "Nueva Reserva", desc: "Alerta cuando llega una reserva nueva" },
                    { key: "notifyOnCheckIn", label: "Check-in Procesado", desc: "Al completar una llegada de huésped" },
                    { key: "notifyOnPayment", label: "Pago Registrado", desc: "Confirmación de cobros exitosos" },
                    { key: "notifyOnLowInventory", label: "Inventario Bajo", desc: "Cuando un producto cae por debajo del mínimo" },
                  ].map(({ key, label, desc }) => (
                    <div key={key} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/40">
                      <div>
                        <p className="text-[13px] font-medium">{label}</p>
                        <p className="text-[11px] text-muted-foreground">{desc}</p>
                      </div>
                      <Switch
                        checked={settings[key as keyof typeof settings] as boolean}
                        onCheckedChange={(v) => updateSettings({ [key]: v } as Partial<typeof settings>)}
                      />
                    </div>
                  ))}
                </div>
              </GlassCard>

              {/* Bloque 4: Facturación y Recibos */}
              <GlassCard className="space-y-5">
                <div>
                  <h2 className="text-[15px] font-semibold">Facturación y Recibos</h2>
                  <p className="text-[12px] text-muted-foreground mt-0.5">Configuración de impuestos y documentos</p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-[12px]">Porcentaje de IVA / Impuesto (%)</Label>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={settings.taxPercent}
                      onChange={(e) => updateSettings({ taxPercent: parseFloat(e.target.value) || 0 })}
                      className="h-9 text-[13px]"
                    />
                    <p className="text-[11px] text-muted-foreground">Actualmente: {settings.taxPercent}% aplicado a todos los servicios</p>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/40">
                    <div>
                      <p className="text-[13px] font-medium">Recibo Automático</p>
                      <p className="text-[11px] text-muted-foreground">Generar recibo PDF al completar cada cobro</p>
                    </div>
                    <Switch
                      checked={settings.enableAutoReceipt}
                      onCheckedChange={(v) => updateSettings({ enableAutoReceipt: v })}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-[12px]">Mensaje de pie de recibo</Label>
                    <Input
                      value={settings.receiptFooterText}
                      onChange={(e) => updateSettings({ receiptFooterText: e.target.value })}
                      placeholder="Mensaje de agradecimiento..."
                      className="h-9 text-[13px]"
                      maxLength={120}
                    />
                    <p className="text-[11px] text-muted-foreground">{settings.receiptFooterText.length}/120 caracteres</p>
                  </div>
                </div>
              </GlassCard>
            </div>
          </TabsContent>

          <TabsContent value="theming" className="mt-0 outline-none">
            <div className="bg-card border border-border/40 rounded-xl p-6 max-w-2xl">
              <h2 className="text-lg font-semibold mb-4">Personalización Visual y Preferencias</h2>
              
              <div className="space-y-6">
                <div>
                  <label className="text-[13px] font-medium block mb-2">Tema Base</label>
                  <button
                    onClick={toggleTheme}
                    className="px-4 py-2 bg-muted/50 border border-border/50 rounded-lg text-[13px] hover:bg-muted transition-colors"
                  >
                    Activar Modo {theme === "dark" ? "Claro" : "Oscuro"}
                  </button>
                </div>
                
                <div className="space-y-4 pt-4 border-t border-border/40">
                  <h3 className="text-[14px] font-medium">Preferencias de Interfaz (Guardadas localmente)</h3>
                  
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border/40">
                    <div>
                      <p className="text-[13px] font-medium">Animaciones Fluidas</p>
                      <p className="text-[11px] text-muted-foreground">Activar transiciones y efectos visuales avanzados.</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ animationsEnabled: !settings.animationsEnabled })}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${settings.animationsEnabled ? 'bg-primary' : 'bg-input'}`}
                    >
                      <span className={`pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform ${settings.animationsEnabled ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/20 border border-border/40">
                    <div>
                      <p className="text-[13px] font-medium">Modo Compacto</p>
                      <p className="text-[11px] text-muted-foreground">Reducir el espaciado en tablas y listas largas.</p>
                    </div>
                    <button
                      onClick={() => updateSettings({ compactMode: !settings.compactMode })}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${settings.compactMode ? 'bg-primary' : 'bg-input'}`}
                    >
                      <span className={`pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform ${settings.compactMode ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="subscription" className="mt-0 outline-none">
            <div className="bg-card border border-border/40 rounded-xl p-6 max-w-2xl">
              <h2 className="text-lg font-semibold mb-6">Detalles de Suscripción</h2>
              {subscription ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-[13px]">
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                      <span className="text-muted-foreground block mb-1">Plan Actual</span>
                      <span className="font-semibold text-primary capitalize">{subscription.plan}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                      <span className="text-muted-foreground block mb-1">Estado de Pago</span>
                      <span className={`font-medium ${subscription.paymentStatus === 'Pagado' ? 'text-green-600' : 'text-amber-600'}`}>{subscription.paymentStatus}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                      <span className="text-muted-foreground block mb-1">Monto de Renovación</span>
                      <span className="font-semibold">${subscription.priceMonthly.toLocaleString("es-CO")} / {BILLING_CYCLE_LABELS[subscription.billingCycle].toLowerCase()}</span>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/30 border border-border/40">
                      <span className="text-muted-foreground block mb-1">Capacidad Máxima</span>
                      <span className="font-medium">{subscription.maxRooms} Habs. en {subscription.maxBranches} Sedes</span>
                    </div>
                  </div>
                  <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20 text-[13px]">
                    <p className="font-medium mb-1">Soporte Premium 24/7</p>
                    <p className="text-muted-foreground">{subscription.addons.premiumSupport ? "Activado en su cuenta." : "No incluido en su plan actual."}</p>
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground text-[13px]">No se encontró información de suscripción vinculada a esta empresa.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
