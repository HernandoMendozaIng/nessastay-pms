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
import { Building2, BedDouble, Tag, Users, FileText, Palette, ScrollText, Receipt } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_SUBSCRIPTIONS } from "@/services/tenants.service";
import { BILLING_CYCLE_LABELS } from "@/lib/services/pricing-engine";
import { useTheme } from "@/components/ThemeProvider";

const SettingsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "properties";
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
  }, [searchParams]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setSearchParams({ tab: value });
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

          <TabsContent value="theming" className="mt-0 outline-none">
            <div className="bg-card border border-border/40 rounded-xl p-6 max-w-2xl">
              <h2 className="text-lg font-semibold mb-4">Personalización Visual</h2>
              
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
                
                <div className="pt-4 border-t border-border/40 text-muted-foreground text-[13px]">
                  El motor de theming avanzado de colores primarios y avatares por rol está integrado en el código central. Esta pantalla sirve como base para futuros rediseños.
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
