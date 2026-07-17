import { useState } from "react";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { ROLE_PERMISSIONS } from "@/lib/types/auth";
import { AVAILABLE_REPORTS, REPORT_CATEGORIES, ReportCategory } from "@/lib/types/reports";
import { FileText, Download, Lock, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const ReportsDashboard = () => {
  const { session } = useAuth();
  const [search, setSearch] = useState("");
  const [downloading, setDownloading] = useState<string | null>(null);

  if (!session) return null;

  // Check general access to reports module
  const canAccessReports = ROLE_PERMISSIONS[session.user.role]?.some(
    p => p.module === "reports" && p.actions.includes("read")
  ) ?? false;
  
  // Determine which reports this user can see
  // Admins and sub-admins can see all reports.
  // Receptionists can only see what is in their allowedReports array.
  const isManagement = ["tenant_admin", "sub_admin", "super_admin"].includes(session.user.role);
  const allowedReports = session.user.allowedReports || [];

  const visibleReports = AVAILABLE_REPORTS.filter(report => {
    // 1. Check if user is allowed to see this report
    if (!isManagement && !allowedReports.includes(report.id)) return false;
    
    // 2. Filter by search query
    if (search && !report.name.toLowerCase().includes(search.toLowerCase()) && !report.description.toLowerCase().includes(search.toLowerCase())) return false;
    
    return true;
  });

  const handleDownload = (reportId: string, format: "pdf" | "csv") => {
    setDownloading(reportId);
    // Simulate network request
    setTimeout(() => {
      setDownloading(null);
      toast.success(`Informe generado exitosamente en formato ${format.toUpperCase()}`);
    }, 1500);
  };

  if (!canAccessReports) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="h-12 w-12 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-semibold">Acceso Denegado</h2>
          <p className="text-sm text-muted-foreground">No tienes permisos para ver esta sección.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Centro de Informes</h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">
                Genera y descarga informes operativos, financieros y estadísticos.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar informe..."
                className="pl-9 h-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-8">
            {Object.entries(REPORT_CATEGORIES).map(([catKey, catName]) => {
              const catReports = visibleReports.filter(r => r.category === catKey as ReportCategory);
              
              if (catReports.length === 0) return null;

              return (
                <div key={catKey} className="space-y-3">
                  <h3 className="text-[14px] font-semibold text-primary flex items-center gap-2 border-b border-border/40 pb-2">
                    <FileText className="h-4 w-4" />
                    {catName}
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {catReports.map(report => (
                      <GlassCard key={report.id} className="p-4 flex flex-col justify-between group hover:border-primary/30 transition-colors">
                        <div>
                          <p className="font-semibold text-[14px]">{report.name}</p>
                          <p className="text-[12px] text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                            {report.description}
                          </p>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-border/40 flex items-center gap-2">
                          <Button 
                            variant="default" 
                            size="sm" 
                            className="w-full text-[12px] h-8 gap-2"
                            onClick={() => handleDownload(report.id, "pdf")}
                            disabled={downloading === report.id}
                          >
                            <Download className="h-3.5 w-3.5" /> 
                            {downloading === report.id ? "Generando..." : "PDF"}
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full text-[12px] h-8 gap-2"
                            onClick={() => handleDownload(report.id, "csv")}
                            disabled={downloading === report.id}
                          >
                            <FileText className="h-3.5 w-3.5" /> 
                            CSV
                          </Button>
                        </div>
                      </GlassCard>
                    ))}
                  </div>
                </div>
              );
            })}
            
            {visibleReports.length === 0 && (
              <GlassCard className="py-12 flex flex-col items-center justify-center text-center">
                <div className="h-12 w-12 rounded-xl bg-muted/50 flex items-center justify-center mb-4">
                  <Filter className="h-6 w-6 text-muted-foreground" />
                </div>
                <p className="text-[14px] font-semibold">No se encontraron informes</p>
                <p className="text-[12px] text-muted-foreground mt-1 max-w-md">
                  Intenta ajustar tu búsqueda o contacta al administrador si crees que deberías tener acceso a más informes.
                </p>
              </GlassCard>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  );
};

export default ReportsDashboard;
