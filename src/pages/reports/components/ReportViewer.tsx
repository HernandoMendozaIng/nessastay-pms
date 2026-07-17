// ============================================================
// NessaStay PMS — Report Viewer (The core workspace for a report)
// ============================================================
import { useState, useEffect } from "react";
import { ReportDefinition, ReportFilters, DEFAULT_FILTERS, ExportFormat } from "@/lib/types/reports";
import { getMockPreviewData } from "../data/reportMockData";
import { addAuditLog } from "../data/auditLogs";
import { useAuth } from "@/contexts/AuthContext";
import { ReportPreviewPanel } from "./ReportPreview";
import { ReportFiltersPanel } from "./ReportFilters";
import { ReportHelpPanel } from "./ReportHelp";
import { ExportBar } from "./ExportBar";
import { AuditModifyDialog } from "./AuditModifyDialog";
import { SIREWizard } from "./SIREWizard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, BarChart3, SlidersHorizontal, Settings } from "lucide-react";
import { toast } from "sonner";

interface ReportViewerProps {
  report: ReportDefinition;
  onBack: () => void;
}

export function ReportViewer({ report, onBack }: ReportViewerProps) {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState("preview");
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT_FILTERS);
  const [isModifying, setIsModifying] = useState(false);
  const [showSIREWizard, setShowSIREWizard] = useState(false);
  
  // Dynamic data based on report and filters (mocked for now)
  const data = getMockPreviewData(report.id, report.category);

  // Log view when component mounts
  useEffect(() => {
    if (session) {
      addAuditLog({
        timestamp: new Date(),
        userId: session.user.id,
        userName: session.user.name,
        userRole: session.user.role,
        hotelName: "Hotel Principal", // Should come from tenant context
        propertyId: "default",
        shift: filters.shift || "Desconocido",
        reportId: report.id,
        reportName: report.name,
        action: "view",
      });
    }
  }, [report.id, session]);

  const handleApplyFilters = () => {
    toast.success("Filtros aplicados. Actualizando datos...");
    // Log filter apply
    if (session) {
      addAuditLog({
        timestamp: new Date(),
        userId: session.user.id,
        userName: session.user.name,
        userRole: session.user.role,
        hotelName: "Hotel Principal",
        propertyId: "default",
        shift: filters.shift || "Desconocido",
        reportId: report.id,
        reportName: report.name,
        action: "generate",
        newData: JSON.stringify(filters),
      });
    }
  };

  const handleExport = async (format: ExportFormat) => {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 1500));
    
    // Log export
    if (session) {
      addAuditLog({
        timestamp: new Date(),
        userId: session.user.id,
        userName: session.user.name,
        userRole: session.user.role,
        hotelName: "Hotel Principal",
        propertyId: "default",
        shift: filters.shift || "Desconocido",
        reportId: report.id,
        reportName: report.name,
        action: "export",
        newData: `Formato: ${format}`,
      });
    }
    
    toast.success(`Informe exportado exitosamente como ${format.toUpperCase()}`);
  };

  const handleModifyConfirm = (reason: string) => {
    if (session) {
      addAuditLog({
        timestamp: new Date(),
        userId: session.user.id,
        userName: session.user.name,
        userRole: session.user.role,
        hotelName: "Hotel Principal",
        propertyId: "default",
        shift: filters.shift || "Desconocido",
        reportId: report.id,
        reportName: report.name,
        action: "modify",
        reason: reason,
        previousData: "Datos originales del sistema",
        newData: "Datos modificados manualmente",
      });
    }
    toast.success("Modificación registrada en el log inmutable de auditoría");
  };

  const handleSIREComplete = () => {
    setShowSIREWizard(false);
    toast.success("Registro SIRE completado y auditado exitosamente");
    
    // Log SIRE completion
    if (session) {
      addAuditLog({
        timestamp: new Date(),
        userId: session.user.id,
        userName: session.user.name,
        userRole: session.user.role,
        hotelName: "Hotel Principal",
        propertyId: "default",
        shift: filters.shift || "Desconocido",
        reportId: report.id,
        reportName: report.name,
        action: "generate",
        newData: "Ejecución de validaciones y registro SIRE completo (6 pasos)",
      });
    }
  };

  if (showSIREWizard) {
    return <SIREWizard onComplete={handleSIREComplete} onCancel={() => setShowSIREWizard(false)} />;
  }

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden rounded-xl border border-border/40 shadow-sm">
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border/40 bg-muted/10 shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack} className="h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-lg font-bold tracking-tight">{report.name}</h2>
            <p className="text-[12px] text-muted-foreground">{report.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {report.isSIRE && (
            <Button onClick={() => setShowSIREWizard(true)} className="bg-red-500 hover:bg-red-600 text-white h-8 text-[12px]">
              Ejecutar Validación SIRE
            </Button>
          )}
          {session?.user.role.includes("admin") && (
            <Button variant="outline" size="sm" onClick={() => setIsModifying(true)} className="h-8 text-[12px] gap-2 border-destructive/20 text-destructive hover:bg-destructive hover:text-white">
              <Settings className="h-3.5 w-3.5" /> Modificar
            </Button>
          )}
        </div>
      </div>

      {/* Main Content Workspace */}
      <div className="flex-1 flex min-h-0">
        
        {/* Left/Center: Tabs Content */}
        <div className="flex-1 flex flex-col min-w-0 p-4 border-r border-border/40">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="w-full justify-start border-b border-border/40 rounded-none bg-transparent p-0 h-10 shrink-0">
              <TabsTrigger value="preview" className="rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary px-6 gap-2">
                <BarChart3 className="h-4 w-4" /> Previsualización
              </TabsTrigger>
              <TabsTrigger value="help" className="rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary px-6 gap-2">
                <BookOpen className="h-4 w-4" /> Capacitación y Uso
              </TabsTrigger>
            </TabsList>
            
            <div className="flex-1 min-h-0 pt-4">
              <TabsContent value="preview" className="h-full m-0">
                <ReportPreviewPanel data={data} chartType={report.chartType} />
              </TabsContent>
              <TabsContent value="help" className="h-full m-0">
                <ReportHelpPanel report={report} />
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Right: Filters sidebar */}
        <div className="w-[300px] p-4 bg-muted/10 shrink-0 hidden md:block">
          <ReportFiltersPanel 
            filters={filters} 
            onChange={setFilters} 
            onApply={handleApplyFilters} 
          />
        </div>

      </div>

      {/* Bottom: Export Bar */}
      <ExportBar onExport={handleExport} disabled={activeTab === "help"} />

      {/* Modals */}
      <AuditModifyDialog 
        open={isModifying} 
        onOpenChange={setIsModifying} 
        report={report}
        onConfirm={handleModifyConfirm}
      />

    </div>
  );
}
