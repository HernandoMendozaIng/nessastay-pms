// ============================================================
// NessaStay PMS — Report Mock Data for Previews
// ============================================================
import { ReportPreviewData, KPICard, ChartDataPoint, PreviewRow } from "@/lib/types/reports";

// ─── Helper formatters ────────────────────────────────────────
const cop = (n: number) => `$${n.toLocaleString("es-CO")} COP`;

// ─── Mock Datasets per Category ──────────────────────────────

const MONTHS_ES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

// Dashboard data
const dashboardPreview: ReportPreviewData = {
  kpis: [
    { label: "Ocupación Hoy", value: "78%", trend: "up", trendPercent: 5, format: "percent" },
    { label: "Ingresos del Día", value: cop(4850000), trend: "up", trendPercent: 12, format: "currency" },
    { label: "ADR", value: cop(285000), trend: "neutral", trendPercent: 0, format: "currency" },
    { label: "RevPAR", value: cop(222300), trend: "up", trendPercent: 8, format: "currency" },
  ],
  chartData: MONTHS_ES.map((m, i) => ({
    label: m, value: 60 + Math.round(Math.random() * 30),
    value2: 180000 + Math.round(Math.random() * 150000),
  })),
  tableRows: [
    { Métrica: "Ocupación", Hoy: "78%", Semana: "72%", Mes: "68%", Meta: "75%" },
    { Métrica: "ADR", Hoy: "$285.000", Semana: "$278.000", Mes: "$262.000", Meta: "$280.000" },
    { Métrica: "RevPAR", Hoy: "$222.300", Semana: "$200.160", Mes: "$178.160", Meta: "$210.000" },
    { Métrica: "Ingresos Totales", Hoy: "$4.850.000", Semana: "$29.100.000", Mes: "$112.800.000", Meta: "$130.000.000" },
    { Métrica: "Hab. Disponibles", Hoy: "45", Semana: "45", Mes: "45", Meta: "45" },
  ],
  executiveSummary: "El hotel presenta una ocupación de 78% hoy, superando la meta del 75%. El ADR se mantiene en $285.000, ligeramente por encima de la meta. El RevPAR de $222.300 representa un crecimiento del 8% vs. la semana anterior.",
};

// Financial data
const financialPreview: ReportPreviewData = {
  kpis: [
    { label: "Ingresos Totales", value: cop(112800000), trend: "up", trendPercent: 8, format: "currency" },
    { label: "Egresos", value: cop(68400000), trend: "down", trendPercent: 2, format: "currency" },
    { label: "Utilidad Bruta", value: cop(44400000), trend: "up", trendPercent: 15, format: "currency" },
    { label: "Margen %", value: "39.4%", trend: "up", trendPercent: 3, format: "percent" },
  ],
  chartData: MONTHS_ES.map((m, i) => ({
    label: m,
    value: 80000000 + Math.round(Math.random() * 60000000),
    value2: 45000000 + Math.round(Math.random() * 30000000),
  })),
  tableRows: [
    { Concepto: "Alojamiento", Monto: "$85.600.000", Variación: "+10%", "% del Total": "75.9%" },
    { Concepto: "Restaurante", Monto: "$18.300.000", Variación: "+5%", "% del Total": "16.2%" },
    { Concepto: "Minibar", Monto: "$4.200.000", Variación: "+3%", "% del Total": "3.7%" },
    { Concepto: "Servicios Adicionales", Monto: "$4.700.000", Variación: "+15%", "% del Total": "4.2%" },
    { Concepto: "TOTAL INGRESOS", Monto: "$112.800.000", Variación: "+8%", "% del Total": "100%" },
  ],
  executiveSummary: "El hotel generó ingresos por $112.8M en el período analizado, con una utilidad bruta de $44.4M (39.4% de margen). El alojamiento continúa siendo la principal fuente de ingresos con el 75.9%, seguido por el restaurante con el 16.2%.",
};

// Revenue Management
const revenuePreview: ReportPreviewData = {
  kpis: [
    { label: "ADR", value: cop(285000), subValue: "+5% vs año ant.", trend: "up", trendPercent: 5 },
    { label: "RevPAR", value: cop(222300), subValue: "+8% vs año ant.", trend: "up", trendPercent: 8 },
    { label: "GOPPAR", value: cop(156000), subValue: "+3% vs año ant.", trend: "up", trendPercent: 3 },
    { label: "Ocupación", value: "78%", subValue: "Meta: 75%", trend: "up", trendPercent: 4 },
  ],
  chartData: MONTHS_ES.map((m, i) => ({
    label: m,
    value: 180000 + Math.round(Math.random() * 120000), // ADR
    value2: 130000 + Math.round(Math.random() * 100000), // RevPAR
    value3: 90000 + Math.round(Math.random() * 80000), // GOPPAR
  })),
  tableRows: [
    { Fecha: "2026-07-01", "Hab. Disponibles": "45", "Hab. Ocupadas": "38", "Ingresos": "$10.830.000", "ADR": "$285.000", "RevPAR": "$240.667" },
    { Fecha: "2026-07-02", "Hab. Disponibles": "45", "Hab. Ocupadas": "32", "Ingresos": "$8.960.000", "ADR": "$280.000", "RevPAR": "$199.111" },
    { Fecha: "2026-07-03", "Hab. Disponibles": "45", "Hab. Ocupadas": "40", "Ingresos": "$11.600.000", "ADR": "$290.000", "RevPAR": "$257.778" },
    { Fecha: "2026-07-04", "Hab. Disponibles": "45", "Hab. Ocupadas": "43", "Ingresos": "$12.470.000", "ADR": "$290.000", "RevPAR": "$277.111" },
    { Fecha: "2026-07-05", "Hab. Disponibles": "45", "Hab. Ocupadas": "35", "Ingresos": "$9.800.000", "ADR": "$280.000", "RevPAR": "$217.778" },
  ],
  executiveSummary: "Los indicadores de Revenue Management muestran una tendencia positiva. El ADR de $285.000 supera la meta en 1.8%, mientras que el RevPAR de $222.300 está por encima del objetivo gracias a la ocupación del 78%. El GOPPAR de $156.000 indica buena rentabilidad operativa.",
};

// Reservations data
const reservationsPreview: ReportPreviewData = {
  kpis: [
    { label: "Reservas Totales", value: 245, trend: "up", trendPercent: 12 },
    { label: "Confirmadas", value: 218, subValue: "89%", trend: "up" },
    { label: "Canceladas", value: 19, subValue: "7.8%", trend: "down", trendPercent: 2 },
    { label: "No Shows", value: 8, subValue: "3.3%", trend: "neutral" },
  ],
  chartData: [
    { label: "Directas", value: 85 },
    { label: "Booking.com", value: 72 },
    { label: "Expedia", value: 48 },
    { label: "Airbnb", value: 22 },
    { label: "Corporativas", value: 18 },
  ],
  tableRows: [
    { "N° Reserva": "RES-2890", Huésped: "Carlos Pérez", "Check-In": "2026-07-16", "Check-Out": "2026-07-18", Hab: "305", Canal: "Booking.com", Estado: "Confirmada", Total: "$570.000" },
    { "N° Reserva": "RES-2891", Huésped: "Ana García", "Check-In": "2026-07-16", "Check-Out": "2026-07-17", Hab: "201", Canal: "Directa", Estado: "Check-In", Total: "$285.000" },
    { "N° Reserva": "RES-2892", Huésped: "John Smith", "Check-In": "2026-07-17", "Check-Out": "2026-07-20", Hab: "Suite 501", Canal: "Expedia", Estado: "Confirmada", Total: "$2.100.000" },
    { "N° Reserva": "RES-2893", Huésped: "María López", "Check-In": "2026-07-15", "Check-Out": "2026-07-16", Hab: "102", Canal: "Corporativa", Estado: "Check-Out", Total: "$320.000" },
    { "N° Reserva": "RES-2894", Huésped: "Pierre Dubois", "Check-In": "2026-07-18", "Check-Out": "2026-07-22", Hab: "404", Canal: "Airbnb", Estado: "Pendiente", Total: "$1.200.000" },
  ],
  executiveSummary: "Se registraron 245 reservas en el período, con una tasa de conversión del 89% (218 confirmadas). Las cancelaciones representan el 7.8%, dentro del rango aceptable. Booking.com lidera los canales con 72 reservas, seguido de reservas directas con 85.",
};

// SIRE data
const sirePreview: ReportPreviewData = {
  kpis: [
    { label: "Registros SIRE", value: 312, trend: "up" },
    { label: "Nacionales", value: 198, subValue: "63.5%" },
    { label: "Extranjeros", value: 114, subValue: "36.5%" },
    { label: "Cumplimiento", value: "97.4%", trend: "up", format: "percent" },
  ],
  chartData: [
    { label: "Colombia", value: 198 },
    { label: "Venezuela", value: 28 },
    { label: "Ecuador", value: 18 },
    { label: "México", value: 15 },
    { label: "España", value: 12 },
    { label: "Otros", value: 41 },
  ],
  tableRows: [
    { "N° Registro": "SIRE-2026-001234", Huésped: "Carlos Pérez", Documento: "CC 10234567", Nacionalidad: "Colombia", "Check-In": "2026-07-16", "Check-Out": "2026-07-18", "Estado SIRE": "✓ Registrado" },
    { "N° Registro": "SIRE-2026-001235", Huésped: "John Smith", Documento: "Pasaporte US-4859201", Nacionalidad: "EE.UU.", "Check-In": "2026-07-17", "Check-Out": "2026-07-20", "Estado SIRE": "✓ Registrado" },
    { "N° Registro": "SIRE-2026-001236", Huésped: "María García", Documento: "CE 8754321", Nacionalidad: "Venezuela", "Check-In": "2026-07-16", "Check-Out": "2026-07-19", "Estado SIRE": "⚠ Pendiente" },
    { "N° Registro": "SIRE-2026-001237", Huésped: "Pierre Dubois", Documento: "Pasaporte FR-12345678", Nacionalidad: "Francia", "Check-In": "2026-07-18", "Check-Out": "2026-07-22", "Estado SIRE": "✓ Registrado" },
  ],
  executiveSummary: "El hotel mantiene un 97.4% de cumplimiento en registros SIRE. Se han registrado 312 huéspedes, 36.5% extranjeros. Solo 8 registros están pendientes. Colombia lidera las procedencias con 198 huéspedes, seguida de Venezuela con 28.",
};

// Camarería data
const cameraPreview: ReportPreviewData = {
  kpis: [
    { label: "Habitaciones Asignadas", value: 38, trend: "neutral" },
    { label: "Completadas", value: 31, subValue: "81.6%", trend: "up" },
    { label: "Tiempo Promedio", value: "32 min", trend: "down", trendPercent: 5 },
    { label: "Calificación Promedio", value: "4.3/5", trend: "up" },
  ],
  chartData: [
    { label: "Turno Mañana", value: 25, value2: 22 },
    { label: "Turno Tarde", value: 18, value2: 15 },
    { label: "Turno Noche", value: 8, value2: 7 },
  ],
  tableRows: [
    { Camarera: "Rosa Martínez", "Habitaciones/Turno": "14", "Tiempo Promedio": "28 min", Calificación: "4.8/5", Ausentismo: "0%" },
    { Camarera: "Gloria Patiño", "Habitaciones/Turno": "12", "Tiempo Promedio": "31 min", Calificación: "4.5/5", Ausentismo: "0%" },
    { Camarera: "Esperanza Ríos", "Habitaciones/Turno": "10", "Tiempo Promedio": "38 min", Calificación: "4.1/5", Ausentismo: "5%" },
    { Camarera: "Consuelo Vega", "Habitaciones/Turno": "11", "Tiempo Promedio": "33 min", Calificación: "4.4/5", Ausentismo: "0%" },
  ],
  executiveSummary: "El equipo de camarería completó 31 de 38 habitaciones (81.6%) con un tiempo promedio de 32 minutos, mejorando un 5% vs. la semana anterior. Rosa Martínez lidera con 14 habitaciones por turno y calificación de 4.8/5.",
};

// Generic fallback data
const genericPreview: ReportPreviewData = {
  kpis: [
    { label: "Total Período", value: "2.847", trend: "up", trendPercent: 8 },
    { label: "Promedio Diario", value: "94.9", trend: "up", trendPercent: 5 },
    { label: "Máximo", value: "168", trend: "neutral" },
    { label: "Cumplimiento Meta", value: "91.2%", trend: "up", trendPercent: 3, format: "percent" },
  ],
  chartData: MONTHS_ES.slice(0, 7).map((m, i) => ({
    label: m,
    value: 70 + Math.round(Math.random() * 80),
    value2: 50 + Math.round(Math.random() * 60),
  })),
  tableRows: [
    { Período: "Semana 1", Valor: "425", Variación: "+12%", Meta: "400", Cumplimiento: "106.3%" },
    { Período: "Semana 2", Valor: "398", Variación: "-6.4%", Meta: "400", Cumplimiento: "99.5%" },
    { Período: "Semana 3", Valor: "441", Variación: "+10.8%", Meta: "420", Cumplimiento: "105.0%" },
    { Período: "Semana 4", Valor: "412", Variación: "-6.6%", Meta: "420", Cumplimiento: "98.1%" },
  ],
  executiveSummary: "Los resultados del período analizado muestran un desempeño positivo con un cumplimiento promedio del 91.2% sobre las metas establecidas. Se observa una tendencia al alza del 8% respecto al período anterior.",
};

// ─── Main export ──────────────────────────────────────────────
export function getMockPreviewData(reportId: string, category: string): ReportPreviewData {
  if (category === "dashboard" || reportId.startsWith("dash_")) return dashboardPreview;
  if (category === "financiero" || reportId.startsWith("fin_")) return financialPreview;
  if (category === "revenue" || reportId.startsWith("rev_")) return revenuePreview;
  if (category === "reservas" || reportId.startsWith("res_")) return reservationsPreview;
  if (category === "sire" || reportId.startsWith("sire_")) return sirePreview;
  if (category === "camareria" || reportId.startsWith("cam_")) return cameraPreview;
  return genericPreview;
}
