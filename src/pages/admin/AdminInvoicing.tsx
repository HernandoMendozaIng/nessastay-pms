// ============================================================
// NessaStay PMS — Admin: Electronic Invoicing Configuration (DIAN - Colombia)
// ============================================================

import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { GlassCard } from "@/components/GlassCard";
import { useAuth } from "@/contexts/AuthContext";
import { FileText, Save, UploadCloud, ShieldCheck, Key } from "lucide-react";
import { toast } from "sonner";

const AdminInvoicing = () => {
  const { session } = useAuth();
  
  // Mock state for DIAN invoicing configuration
  const [config, setConfig] = useState({
    businessName: session?.tenant.name || "",
    docType: "NIT", // NIT, CC, CE
    nit: "",
    dv: "", // Digito de verificación
    address: "",
    city: "Bogotá, D.C.",
    department: "Bogotá",
    email: "",
    ciiu: "5511", // Hoteles
    taxRegime: "Responsable de IVA", // Responsable de IVA, No responsable, Régimen Simple
    fiscalResp: "R-99-PN", // O-13, O-15, O-47
    
    // Resolution
    resolutionNumber: "",
    resolutionDate: "",
    resolutionEndDate: "",
    prefix: "FE",
    rangeStart: "1",
    rangeEnd: "1000",
    
    // Tech Details
    softwareId: "",
    softwarePin: "",
    testSetId: "",
    techKey: "", // Clave Técnica
    dianEnv: "testing", // testing or production
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setConfig((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    toast.success("Configuración de facturación DIAN guardada exitosamente");
  };

  return (
    <div className="h-full w-full">
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[900px] mx-auto pb-10">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Facturación Electrónica DIAN</h1>
            <p className="text-muted-foreground text-[13px] mt-0.5">
              Configuración de los parámetros tributarios y de proveedor tecnológico para Colombia
            </p>
          </div>

          <div className="grid gap-6">
            {/* Datos del Contribuyente */}
            <GlassCard className="p-6">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Datos del Contribuyente
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="space-y-1.5 md:col-span-12">
                  <label className="text-[13px] font-medium">Razón Social</label>
                  <input
                    type="text"
                    name="businessName"
                    value={config.businessName}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                
                <div className="space-y-1.5 md:col-span-3">
                  <label className="text-[13px] font-medium">Tipo Doc.</label>
                  <select
                    name="docType"
                    value={config.docType}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="NIT">NIT</option>
                    <option value="CC">Cédula de Ciudadanía</option>
                    <option value="CE">Cédula de Extranjería</option>
                  </select>
                </div>
                <div className="space-y-1.5 md:col-span-7">
                  <label className="text-[13px] font-medium">Número de Documento</label>
                  <input
                    type="text"
                    name="nit"
                    value={config.nit}
                    onChange={handleChange}
                    placeholder="Ej. 900123456"
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[13px] font-medium">DV</label>
                  <input
                    type="text"
                    name="dv"
                    value={config.dv}
                    onChange={handleChange}
                    placeholder="Ej. 7"
                    maxLength={1}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-4">
                  <label className="text-[13px] font-medium">Actividad Econ. (CIIU)</label>
                  <input
                    type="text"
                    name="ciiu"
                    value={config.ciiu}
                    onChange={handleChange}
                    placeholder="Ej. 5511"
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-4">
                  <label className="text-[13px] font-medium">Régimen</label>
                  <select
                    name="taxRegime"
                    value={config.taxRegime}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="Responsable de IVA">Responsable de IVA</option>
                    <option value="No Responsable de IVA">No Responsable de IVA</option>
                    <option value="Régimen Simple">Régimen Simple de Tributación</option>
                  </select>
                </div>
                <div className="space-y-1.5 md:col-span-4">
                  <label className="text-[13px] font-medium">Responsabilidad (RUT)</label>
                  <select
                    name="fiscalResp"
                    value={config.fiscalResp}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="O-13">O-13 Gran Contribuyente</option>
                    <option value="O-15">O-15 Autorretenedor</option>
                    <option value="O-47">O-47 Régimen Simple</option>
                    <option value="R-99-PN">R-99-PN No aplica (Persona Natural)</option>
                    <option value="ZZ">ZZ No aplica</option>
                  </select>
                </div>

                <div className="space-y-1.5 md:col-span-4">
                  <label className="text-[13px] font-medium">Departamento</label>
                  <input
                    type="text"
                    name="department"
                    value={config.department}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-4">
                  <label className="text-[13px] font-medium">Municipio</label>
                  <input
                    type="text"
                    name="city"
                    value={config.city}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-4">
                  <label className="text-[13px] font-medium">Dirección Fiscal</label>
                  <input
                    type="text"
                    name="address"
                    value={config.address}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-12">
                  <label className="text-[13px] font-medium">Correo Electrónico (Recepción de XML/PDF)</label>
                  <input
                    type="email"
                    name="email"
                    value={config.email}
                    onChange={handleChange}
                    placeholder="recepcion.facturas@hotel.com"
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            </GlassCard>

            {/* Resolución DIAN */}
            <GlassCard className="p-6">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Resolución de Facturación Numeración DIAN
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 md:col-span-3">
                  <label className="text-[13px] font-medium">Número de Autorización (1876...)</label>
                  <input
                    type="text"
                    name="resolutionNumber"
                    value={config.resolutionNumber}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                
                <div className="space-y-1.5 md:col-span-1">
                  <label className="text-[13px] font-medium">Prefijo</label>
                  <input
                    type="text"
                    name="prefix"
                    value={config.prefix}
                    onChange={handleChange}
                    placeholder="Ej. FE"
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="text-[13px] font-medium">Rango Inicial</label>
                  <input
                    type="number"
                    name="rangeStart"
                    value={config.rangeStart}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="text-[13px] font-medium">Rango Final</label>
                  <input
                    type="number"
                    name="rangeEnd"
                    value={config.rangeEnd}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-1">
                  <label className="text-[13px] font-medium">Fecha Autorización</label>
                  <input
                    type="date"
                    name="resolutionDate"
                    value={config.resolutionDate}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-1">
                  <label className="text-[13px] font-medium">Fecha Vencimiento</label>
                  <input
                    type="date"
                    name="resolutionEndDate"
                    value={config.resolutionEndDate}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            </GlassCard>

            {/* Credenciales Tecnológicas (PT) / DIAN */}
            <GlassCard className="p-6 border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                <Key className="h-5 w-5 text-amber-500" />
                Credenciales Proveedor Tecnológico DIAN
              </h2>
              <p className="text-[12px] text-muted-foreground mb-4">
                Estos datos se solicitan a través de la plataforma de registro y habilitación de facturadores de la DIAN.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium">Software ID</label>
                  <input
                    type="text"
                    name="softwareId"
                    value={config.softwareId}
                    onChange={handleChange}
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium">Software PIN</label>
                  <input
                    type="password"
                    name="softwarePin"
                    value={config.softwarePin}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[13px] font-medium">Clave Técnica (Para entorno de producción)</label>
                  <input
                    type="text"
                    name="techKey"
                    value={config.techKey}
                    onChange={handleChange}
                    placeholder="Extraída al asociar prefijos en la DIAN"
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium">Test Set ID (Para pruebas)</label>
                  <input
                    type="text"
                    name="testSetId"
                    value={config.testSetId}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-border/50 bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium">Entorno de Operación</label>
                  <select
                    name="dianEnv"
                    value={config.dianEnv}
                    onChange={handleChange}
                    className="w-full text-[13px] px-3 py-2 rounded-lg border border-amber-500/30 bg-background focus:outline-none focus:ring-1 focus:ring-amber-500 font-medium"
                  >
                    <option value="testing">Habilitación (Pruebas)</option>
                    <option value="production">Producción</option>
                  </select>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <h2 className="text-lg font-medium mb-4 flex items-center gap-2">
                <UploadCloud className="h-5 w-5 text-primary" />
                Logo del Hotel para PDF (Representación Gráfica)
              </h2>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-lg bg-muted/50 border-2 border-dashed border-border/60 flex items-center justify-center shrink-0">
                  <span className="text-[10px] text-muted-foreground text-center">Sin<br/>Logo</span>
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-[12px] text-muted-foreground">Sube un logo en formato PNG o JPG. Se imprimirá en la representación gráfica estándar (CUFE y QR se añadirán automáticamente).</p>
                  <button className="px-4 py-2 bg-muted/50 border border-border/50 rounded-lg text-[12px] font-medium hover:bg-muted transition-colors">
                    Examinar archivo
                  </button>
                </div>
              </div>
            </GlassCard>

            <div className="flex justify-end pt-4">
              <button 
                onClick={handleSave}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground text-[13px] font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
              >
                <Save className="h-4 w-4" />
                Guardar Parámetros DIAN
              </button>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default AdminInvoicing;
