// ============================================================
// NessaStay PMS — Reports Service (Capa de Servicios v1)
// ============================================================
import { ReportPreviewData, ReportFilters } from "@/lib/types/reports";
import { getMockPreviewData } from "@/pages/reports/data/reportMockData";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Obtiene los datos de un informe específico basado en los filtros.
 * Simula una carga de base de datos o llamada a backend.
 */
export async function fetchReportData(
  reportId: string,
  category: string,
  filters: ReportFilters,
  propertyId: string,
  tenantId: string
): Promise<ReportPreviewData> {
  // Simulate network latency (between 600ms and 1500ms)
  const latency = Math.floor(Math.random() * 900) + 600;
  await delay(latency);
  
  // Obtenemos los datos base (mockeados temporalmente)
  const baseData = getMockPreviewData(reportId, category);
  
  // Hacemos una simulación simple de reactividad a los filtros
  // (Por ejemplo, si se selecciona una fecha específica, reducimos los valores)
  // AUD-016: ReportFilters usa dateFrom/dateTo (string, viene del <input type="date">
  // de ReportFilters.tsx) — no startDate/endDate (Date), que nunca existieron en el tipo real.
  const startDate = filters.dateFrom ? new Date(filters.dateFrom) : undefined;
  const endDate = filters.dateTo ? new Date(filters.dateTo) : undefined;

  if (category === "financiero" && startDate && endDate) {
    const diffDays = Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24)));
    
    // Si el reporte es por muy pocos días, escalamos los montos para que tenga sentido (simulación contable básica)
    if (diffDays <= 31) {
       const scale = diffDays / 30; // Escalamos a fracción del mes
       const newIngresos = Math.round(112800000 * scale);
       const newEgresos = Math.round(68400000 * scale);
       const newUtilidad = newIngresos - newEgresos;
       
       const cop = (n: number) => `$${n.toLocaleString("es-CO")} COP`;
       
       return {
         ...baseData,
         kpis: [
           { label: "Ingresos Totales", value: cop(newIngresos), trend: "up", trendPercent: 8, format: "currency" },
           { label: "Egresos", value: cop(newEgresos), trend: "down", trendPercent: 2, format: "currency" },
           { label: "Utilidad Bruta", value: cop(newUtilidad), trend: "up", trendPercent: 15, format: "currency" },
           { label: "Margen %", value: ((newUtilidad / newIngresos) * 100).toFixed(1) + "%", trend: "up", trendPercent: 3, format: "percent" },
         ]
       };
    }
  }

  return baseData;
}
