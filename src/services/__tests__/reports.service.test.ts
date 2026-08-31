import { describe, it, expect, vi } from "vitest";
import { fetchReportData } from "../reports.service";
import { ReportFilters } from "@/lib/types/reports";

describe("Reports Service", () => {
  it("fetches generic report data asynchronously", async () => {
    // AUD-016: ReportFilters usa dateFrom/dateTo (string), no startDate/endDate (Date) — nunca existieron en el tipo real.
    const filters: ReportFilters = { datePreset: "today" };
    const data = await fetchReportData("any_id", "general", filters, "p1", "t1");

    expect(data.kpis).toBeDefined();
    expect(data.kpis.length).toBeGreaterThan(0);
    expect(data.tableRows).toBeDefined();
  });

  it("scales financial data based on date range (diffDays <= 31)", async () => {
    // 15 days scale (15/30 = 0.5)
    const filters: ReportFilters = {
      datePreset: "custom",
      dateFrom: "2026-06-01",
      dateTo: "2026-06-16",
    };
    
    const data = await fetchReportData("fin_estado_resultados", "financiero", filters, "p1", "t1");
    
    // Original mock is 112800000. Half is 56400000.
    const ingresosKPI = data.kpis.find(k => k.label === "Ingresos Totales");
    expect(ingresosKPI).toBeDefined();
    
    // We expect the amount to be dynamically scaled (around 56.400.000)
    // The exact string should have "56" in it (56,400,000 or similar depending on locale).
    expect(ingresosKPI?.value).toContain("56");
  });
});
