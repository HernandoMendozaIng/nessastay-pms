import { GlassCard } from "@/components/GlassCard";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  Bar,
  ComposedChart
} from "recharts";
import { TimeFilter } from "./DashboardFilter";

const trendData = {
  hoy: [
    { time: "08:00", ingreso: 120, ocupacion: 45 },
    { time: "10:00", ingreso: 200, ocupacion: 50 },
    { time: "12:00", ingreso: 150, ocupacion: 55 },
    { time: "14:00", ingreso: 400, ocupacion: 65 },
    { time: "16:00", ingreso: 350, ocupacion: 70 },
    { time: "18:00", ingreso: 500, ocupacion: 81 },
  ],
  semana: [
    { time: "Lun", ingreso: 1200, ocupacion: 65 },
    { time: "Mar", ingreso: 1100, ocupacion: 60 },
    { time: "Mié", ingreso: 1400, ocupacion: 70 },
    { time: "Jue", ingreso: 1800, ocupacion: 75 },
    { time: "Vie", ingreso: 2500, ocupacion: 85 },
    { time: "Sáb", ingreso: 3000, ocupacion: 95 },
    { time: "Dom", ingreso: 2000, ocupacion: 80 },
  ],
  mes: [
    { time: "Sem 1", ingreso: 8500, ocupacion: 75 },
    { time: "Sem 2", ingreso: 9200, ocupacion: 80 },
    { time: "Sem 3", ingreso: 10500, ocupacion: 85 },
    { time: "Sem 4", ingreso: 11200, ocupacion: 88 },
  ],
};

const originData = [
  { name: "Booking.com", value: 45, color: "#003580" },
  { name: "Expedia", value: 25, color: "#FFB300" },
  { name: "Web Directa", value: 20, color: "#0ea5e9" }, // primary color
  { name: "Walk-ins", value: 10, color: "#10b981" }, // success color
];

export function DashboardCharts({ timeFilter }: { timeFilter: TimeFilter }) {
  const currentTrendData = trendData[timeFilter] || trendData.hoy;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
      {/* Tendencia de Ingresos y Ocupación */}
      <GlassCard className="lg:col-span-2">
        <h3 className="text-sm font-semibold mb-6 flex items-center gap-2">
          Tendencia de Ingresos y Ocupación
        </h3>
        <div className="h-[300px] w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={currentTrendData}
              margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
              <XAxis 
                dataKey="time" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.7 }}
                dy={10} 
              />
              <YAxis 
                yAxisId="left" 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.7 }}
                dx={-10}
                tickFormatter={(value) => `$${value}`}
              />
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                axisLine={false} 
                tickLine={false}
                tick={{ fill: 'currentColor', fontSize: 12, opacity: 0.7 }}
                dx={10}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  color: '#fff'
                }}
                itemStyle={{ color: '#fff' }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }} />
              <Bar 
                yAxisId="left" 
                dataKey="ingreso" 
                name="Ingreso ($)" 
                fill="hsl(var(--primary))" 
                radius={[4, 4, 0, 0]} 
                barSize={30}
              />
              <Line 
                yAxisId="right" 
                type="monotone" 
                dataKey="ocupacion" 
                name="Ocupación (%)" 
                stroke="hsl(var(--success))" 
                strokeWidth={3}
                dot={{ r: 4, strokeWidth: 2 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Origen de Reservas */}
      <GlassCard>
        <h3 className="text-sm font-semibold mb-2 flex items-center gap-2">
          Origen de las Reservas
        </h3>
        <p className="text-xs text-muted-foreground mb-4">Distribución por canal</p>
        <div className="h-[250px] w-full flex items-center justify-center relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={originData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {originData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: '1px solid rgba(255,255,255,0.1)',
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  backdropFilter: 'blur(10px)',
                  color: '#fff'
                }}
                itemStyle={{ color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
          {/* Central Label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-2xl font-bold">100%</span>
            <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">Total</span>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 gap-y-3">
          {originData.map((entry) => (
            <div key={entry.name} className="flex items-center gap-2 text-xs">
              <span 
                className="w-2.5 h-2.5 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="truncate text-muted-foreground mr-1">{entry.name}</span>
              <span className="font-semibold ml-auto">{entry.value}%</span>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
