// ============================================================
// NessaStay PMS — Report Preview Panel
// ============================================================
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ReportPreviewData, ChartType } from "@/lib/types/reports";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { Bar, BarChart, Line, LineChart, Area, AreaChart, Pie, PieChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";

interface ReportPreviewProps {
  data: ReportPreviewData;
  chartType: ChartType;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function ReportPreviewPanel({ data, chartType }: ReportPreviewProps) {
  
  const renderTrendIcon = (trend?: "up" | "down" | "neutral") => {
    if (trend === "up") return <ArrowUpRight className="h-3 w-3 text-emerald-500" />;
    if (trend === "down") return <ArrowDownRight className="h-3 w-3 text-destructive" />;
    return <Minus className="h-3 w-3 text-muted-foreground" />;
  };

  const renderTrendText = (trend?: "up" | "down" | "neutral", percent?: number) => {
    if (!percent) return null;
    let colorClass = "text-muted-foreground";
    if (trend === "up") colorClass = "text-emerald-500";
    if (trend === "down") colorClass = "text-destructive";
    return <span className={`text-[11px] font-medium ${colorClass}`}>{percent}%</span>;
  };

  return (
    <div className="flex flex-col h-full space-y-6 pb-8">
      
      {/* 1. KPIs Section */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 shrink-0">
        {data.kpis.map((kpi, idx) => (
          <Card key={idx} className="p-4 flex flex-col justify-between border-border/50 shadow-sm">
            <span className="text-[12px] font-medium text-muted-foreground">{kpi.label}</span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-2xl font-bold tracking-tight">{kpi.value}</span>
              {kpi.trendPercent !== undefined && (
                <div className="flex items-center gap-0.5 bg-muted/30 px-1.5 py-0.5 rounded text-[11px]">
                  {renderTrendIcon(kpi.trend)}
                  {renderTrendText(kpi.trend, kpi.trendPercent)}
                </div>
              )}
            </div>
            {kpi.subValue && (
              <span className="text-[11px] text-muted-foreground mt-1 block">{kpi.subValue}</span>
            )}
          </Card>
        ))}
      </div>

      {/* 2. Executive Summary */}
      <div className="bg-primary/5 rounded-lg p-4 border border-primary/10 shrink-0">
        <h4 className="text-[12px] font-semibold text-primary uppercase tracking-wider mb-2">Resumen Ejecutivo Automático</h4>
        <p className="text-[13px] text-muted-foreground leading-relaxed">
          {data.executiveSummary}
        </p>
      </div>

      {/* 3. Main Content: Chart + Table */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        
        {/* Chart Area */}
        {chartType !== "none" && data.chartData.length > 0 && (
          <div className="lg:w-[45%] flex flex-col bg-card rounded-xl border border-border/50 p-4 shrink-0 shadow-sm h-[300px] lg:h-auto">
            <h4 className="text-[13px] font-semibold mb-4">Análisis Gráfico</h4>
            <div className="flex-1 min-h-0 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "bar" ? (
                  <BarChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid hsl(var(--border))' }} />
                    <Bar dataKey="value" fill={COLORS[0]} radius={[4, 4, 0, 0]} />
                    {data.chartData[0]?.value2 !== undefined && <Bar dataKey="value2" fill={COLORS[1]} radius={[4, 4, 0, 0]} />}
                  </BarChart>
                ) : chartType === "line" ? (
                  <LineChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid hsl(var(--border))' }} />
                    <Line type="monotone" dataKey="value" stroke={COLORS[0]} strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                    {data.chartData[0]?.value2 !== undefined && <Line type="monotone" dataKey="value2" stroke={COLORS[1]} strokeWidth={3} dot={{ r: 4 }} />}
                  </LineChart>
                ) : chartType === "area" ? (
                  <AreaChart data={data.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid hsl(var(--border))' }} />
                    <Area type="monotone" dataKey="value" stroke={COLORS[0]} fill={COLORS[0]} fillOpacity={0.2} strokeWidth={2} />
                    {data.chartData[0]?.value2 !== undefined && <Area type="monotone" dataKey="value2" stroke={COLORS[1]} fill={COLORS[1]} fillOpacity={0.2} strokeWidth={2} />}
                  </AreaChart>
                ) : (
                  <PieChart>
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid hsl(var(--border))' }} />
                    <Pie data={data.chartData} dataKey="value" nameKey="label" cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2}>
                      {data.chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Dynamic Table Area */}
        <div className={`flex-1 flex flex-col bg-card rounded-xl border border-border/50 overflow-hidden shadow-sm ${chartType === "none" ? "lg:w-full" : ""}`}>
          <div className="p-4 border-b border-border/50 bg-muted/10 shrink-0">
            <h4 className="text-[13px] font-semibold">Tabla de Datos Dinámica</h4>
          </div>
          <ScrollArea className="flex-1">
            <div className="w-full">
              <table className="w-full text-left border-collapse text-[12px]">
                <thead>
                  <tr>
                    {Object.keys(data.tableRows[0] || {}).map((header, i) => (
                      <th key={i} className="sticky top-0 bg-muted/80 backdrop-blur-sm p-3 font-medium text-muted-foreground border-b border-border whitespace-nowrap z-10">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.tableRows.map((row, i) => (
                    <tr key={i} className="border-b border-border/40 hover:bg-muted/30 transition-colors">
                      {Object.values(row).map((val, j) => {
                        // Check if it's a status field to render a badge
                        const isStatus = typeof val === 'string' && (val.includes("✓") || val.includes("⚠") || ["Confirmada", "Pendiente", "Check-In", "Check-Out"].includes(val));
                        return (
                          <td key={j} className="p-3 whitespace-nowrap">
                            {isStatus ? (
                              <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                val.includes("✓") || val === "Confirmada" || val === "Check-Out" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" :
                                val.includes("⚠") || val === "Pendiente" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400" :
                                val === "Check-In" ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" :
                                "bg-muted text-muted-foreground"
                              }`}>
                                {val}
                              </span>
                            ) : (
                              val
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                  {data.tableRows.length === 0 && (
                    <tr>
                      <td colSpan={100} className="p-8 text-center text-muted-foreground text-[13px]">
                        No hay datos disponibles para los filtros seleccionados
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </ScrollArea>
        </div>

      </div>
    </div>
  );
}
