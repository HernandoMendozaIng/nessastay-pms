// ============================================================
// NessaStay PMS — Main Report Center
// ============================================================
import { useState, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ROLE_PERMISSIONS } from "@/lib/types/auth";
import { ReportDefinition, ReportCategory } from "@/lib/types/reports";
import REPORT_CATALOG from "./data/reportDefinitions";
import { ReportSidebar, ReportCatalog } from "./components/ReportCatalog";
import { ReportViewer } from "./components/ReportViewer";
import { Lock } from "lucide-react";
import { DashboardLayout } from "@/components/DashboardLayout";

export default function ReportCenter() {
  const { session } = useAuth();
  const [activeCategory, setActiveCategory] = useState<ReportCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReport, setSelectedReport] = useState<ReportDefinition | null>(null);

  // Define values based on session (defaulting to empty/false if no session)
  const isManagement = session ? ["tenant_admin", "sub_admin", "super_admin"].includes(session.user.role) : false;
  const allowedReports = session?.user.allowedReports || [];
  const userRole = session?.user.role || "";

  // 1. RBAC - Filter visible reports based on role/permissions
  const visibleReports = useMemo(() => {
    if (!session) return [];
    return REPORT_CATALOG.filter(report => {
      // Access check
      if (!isManagement && !allowedReports.includes(report.id)) return false;
      if (!isManagement && report.access === "management_only") return false;
      if (report.access === "all_admins" && userRole === "receptionist") return false;
      return true;
    });
  }, [isManagement, allowedReports, userRole, session]);

  // 2. Count reports per category
  const reportsCount = useMemo(() => {
    const counts: Record<string, number> = {};
    visibleReports.forEach(r => {
      counts[r.category] = (counts[r.category] || 0) + 1;
    });
    return counts;
  }, [visibleReports]);

  // 3. Extract active categories with at least 1 report
  const activeCategories = Object.keys(reportsCount) as ReportCategory[];

  // 4. Filter for catalog view
  const catalogReports = useMemo(() => {
    return visibleReports.filter(report => {
      if (activeCategory !== "all" && report.category !== activeCategory) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        return report.name.toLowerCase().includes(query) || report.description.toLowerCase().includes(query);
      }
      return true;
    });
  }, [visibleReports, activeCategory, searchQuery]);

  if (!session) return null;

  // Check general access to Reports Module
  const canAccessReports = ROLE_PERMISSIONS[session.user.role]?.some(
    p => p.module === "reports" && p.actions.includes("read")
  ) ?? false;

  // Handle Unauthorized
  if (!canAccessReports) {
    return (
      <DashboardLayout>
        <div className="h-full w-full flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="h-12 w-12 rounded-xl bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-semibold">Acceso Denegado</h2>
            <p className="text-sm text-muted-foreground">No tienes permisos para ver el Centro de Informes.</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Handle Selected Report View
  if (selectedReport) {
    return (
      <DashboardLayout>
        <div className="h-full w-full p-2 md:p-4">
          <ReportViewer 
            report={selectedReport} 
            onBack={() => setSelectedReport(null)} 
          />
        </div>
      </DashboardLayout>
    );
  }

  // Main Catalog View
  return (
    <DashboardLayout>
      <div className="h-full w-full flex overflow-hidden">
        {/* Sidebar - hidden on mobile, full width inside drawer if we add mobile support later */}
        <div className="hidden md:block h-full">
          <ReportSidebar
            categories={activeCategories}
            activeCategory={activeCategory}
            onSelectCategory={setActiveCategory}
            reportsCount={reportsCount}
          />
        </div>

        {/* Main Catalog Area */}
        <ReportCatalog
          reports={catalogReports}
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectReport={setSelectedReport}
        />
      </div>
    </DashboardLayout>
  );
}
