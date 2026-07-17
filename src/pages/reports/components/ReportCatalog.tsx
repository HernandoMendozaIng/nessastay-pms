// ============================================================
// NessaStay PMS — Report Catalog & Sidebar Components
// ============================================================
import { useState } from "react";
import { ReportDefinition, ReportCategory, REPORT_CATEGORY_META } from "@/lib/types/reports";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Search, ChevronRight, LayoutDashboard, DollarSign, TrendingUp, Receipt, CreditCard, ShoppingCart, BedDouble, Sparkles, CalendarDays, Users, Package, Shield, ClipboardList } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// Helper map to dynamically render lucide icons from string
const ICON_MAP: Record<string, React.ElementType> = {
  LayoutDashboard, DollarSign, TrendingUp, Receipt, CreditCard, ShoppingCart, 
  BedDouble, Sparkles, CalendarDays, Users, Package, Shield, ClipboardList
};

interface ReportSidebarProps {
  categories: ReportCategory[];
  activeCategory: ReportCategory | "all";
  onSelectCategory: (cat: ReportCategory | "all") => void;
  reportsCount: Record<string, number>;
}

export function ReportSidebar({ categories, activeCategory, onSelectCategory, reportsCount }: ReportSidebarProps) {
  return (
    <div className="w-[260px] h-full flex flex-col bg-muted/20 border-r border-border/40 shrink-0">
      <div className="p-4 border-b border-border/40 shrink-0">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Categorías</h2>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          <button
            onClick={() => onSelectCategory("all")}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeCategory === "all" ? "bg-primary text-primary-foreground shadow-sm" : "hover:bg-muted text-foreground/80 hover:text-foreground"
            }`}
          >
            <span className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Todos los Informes
            </span>
            <Badge variant={activeCategory === "all" ? "secondary" : "outline"} className="text-[10px] h-5 rounded-full px-2">
              {Object.values(reportsCount).reduce((a, b) => a + b, 0)}
            </Badge>
          </button>
          
          <div className="my-2 border-t border-border/40" />
          
          {categories.map(cat => {
            const meta = REPORT_CATEGORY_META[cat];
            const Icon = ICON_MAP[meta.icon] || Search;
            const count = reportsCount[cat] || 0;
            if (count === 0) return null;

            const isActive = activeCategory === cat;
            
            return (
              <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                  isActive ? "bg-card border border-border shadow-sm text-foreground" : "hover:bg-muted/60 text-foreground/70 hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <div className={`h-6 w-6 rounded-md flex items-center justify-center shrink-0 ${
                    isActive ? `bg-${meta.color}-500/15 text-${meta.color}-500` : "bg-muted text-muted-foreground group-hover:text-foreground"
                  }`}>
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="truncate">{meta.label}</span>
                </span>
                <Badge variant="outline" className={`text-[10px] h-5 rounded-full px-1.5 min-w-[20px] flex items-center justify-center border-border/50 ${isActive ? `text-${meta.color}-500 border-${meta.color}-500/30` : 'text-muted-foreground'}`}>
                  {count}
                </Badge>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

interface ReportCatalogProps {
  reports: ReportDefinition[];
  onSelectReport: (report: ReportDefinition) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeCategory: ReportCategory | "all";
}

export function ReportCatalog({ reports, onSelectReport, searchQuery, onSearchChange, activeCategory }: ReportCatalogProps) {
  
  const headerMeta = activeCategory !== "all" ? REPORT_CATEGORY_META[activeCategory] : null;
  const HeaderIcon = headerMeta ? ICON_MAP[headerMeta.icon] : null;

  return (
    <div className="flex-1 flex flex-col h-full bg-background min-w-0">
      
      {/* Header & Search */}
      <div className="p-6 border-b border-border/40 flex flex-col gap-4 shrink-0 bg-background/50 backdrop-blur-sm z-10 sticky top-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            {activeCategory === "all" ? (
              <>
                <h1 className="text-2xl font-bold tracking-tight">Catálogo de Informes</h1>
                <p className="text-sm text-muted-foreground mt-1">Seleccione un informe para ver análisis, generar datos y exportar.</p>
              </>
            ) : (
              <div className="flex items-center gap-3">
                {HeaderIcon && (
                  <div className={`h-12 w-12 rounded-xl bg-${headerMeta?.color}-500/10 flex items-center justify-center shrink-0`}>
                    <HeaderIcon className={`h-6 w-6 text-${headerMeta?.color}-500`} />
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">{headerMeta?.label}</h1>
                  <p className="text-sm text-muted-foreground mt-1">{headerMeta?.description}</p>
                </div>
              </div>
            )}
          </div>
          <div className="relative w-full sm:w-72 shrink-0">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o palabra clave..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 h-10 bg-background/50"
            />
          </div>
        </div>
      </div>

      {/* Grid */}
      <ScrollArea className="flex-1">
        <div className="p-6">
          {reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="h-16 w-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                <Search className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <h3 className="text-lg font-semibold">No se encontraron informes</h3>
              <p className="text-sm text-muted-foreground mt-2 max-w-md">
                No hay resultados para "{searchQuery}" en esta categoría. Intente con otros términos o seleccione "Todos los Informes".
              </p>
              <Button variant="outline" className="mt-6" onClick={() => onSearchChange("")}>
                Limpiar Búsqueda
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {reports.map(report => {
                const meta = REPORT_CATEGORY_META[report.category];
                return (
                  <GlassCard 
                    key={report.id} 
                    className="flex flex-col group cursor-pointer hover:border-primary/40 hover:shadow-md transition-all overflow-hidden"
                    onClick={() => onSelectReport(report)}
                  >
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <h3 className="font-semibold text-[15px] group-hover:text-primary transition-colors leading-tight">{report.name}</h3>
                        {report.isSIRE && (
                          <Badge variant="outline" className="border-red-500/30 text-red-500 bg-red-500/5 text-[10px] shrink-0">SIRE</Badge>
                        )}
                        {report.isAudit && (
                          <Badge variant="outline" className="border-slate-500/30 text-slate-500 bg-slate-500/5 text-[10px] shrink-0">Log</Badge>
                        )}
                      </div>
                      <p className="text-[12px] text-muted-foreground leading-relaxed line-clamp-3 mb-4 flex-1">
                        {report.description}
                      </p>
                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/40">
                        <span className={`text-[11px] font-medium text-${meta.color}-500/80`}>{meta.label}</span>
                        <div className="flex items-center gap-1 text-[11px] font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0">
                          Abrir Informe <ChevronRight className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
