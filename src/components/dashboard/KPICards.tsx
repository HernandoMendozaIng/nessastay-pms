import { GlassCard } from "@/components/GlassCard";
import { BedDouble, DollarSign, TrendingUp, Wallet, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TimeFilter } from "./DashboardFilter";

interface KPICardsProps {
  timeFilter: TimeFilter;
}

// Simulamos los datos dependiendo del filtro
const mockData = {
  hoy: [
    { label: "Ocupación (%)", value: "81%", icon: BedDouble, change: "+2%", up: true },
    { label: "ADR", value: "$120.50", icon: Wallet, change: "-1.5%", up: false },
    { label: "RevPAR", value: "$97.60", icon: TrendingUp, change: "+3.2%", up: true },
    { label: "Ingresos Totales", value: "$2,450", icon: DollarSign, change: "+5%", up: true },
  ],
  semana: [
    { label: "Ocupación (%)", value: "76%", icon: BedDouble, change: "+4%", up: true },
    { label: "ADR", value: "$118.00", icon: Wallet, change: "+1.2%", up: true },
    { label: "RevPAR", value: "$89.68", icon: TrendingUp, change: "+5.1%", up: true },
    { label: "Ingresos Totales", value: "$15,200", icon: DollarSign, change: "+8%", up: true },
  ],
  mes: [
    { label: "Ocupación (%)", value: "84%", icon: BedDouble, change: "+6%", up: true },
    { label: "ADR", value: "$125.00", icon: Wallet, change: "+3.5%", up: true },
    { label: "RevPAR", value: "$105.00", icon: TrendingUp, change: "+8.2%", up: true },
    { label: "Ingresos Totales", value: "$62,450", icon: DollarSign, change: "+12%", up: true },
  ],
};

export function KPICards({ timeFilter }: KPICardsProps) {
  const stats = mockData[timeFilter] || mockData.hoy;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <AnimatePresence mode="wait">
        {stats.map((stat, i) => (
          <motion.div
            key={`${timeFilter}-${stat.label}`} // Force re-render on filter change for animation
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ delay: i * 0.05, duration: 0.3, ease: "easeOut" }}
          >
            <GlassCard hover>
              <div className="flex items-start justify-between mb-3">
                <span className="text-[11px] uppercase tracking-[0.1em] text-muted-foreground font-medium">
                  {stat.label}
                </span>
                <div className="h-8 w-8 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <div className="text-[28px] font-semibold tracking-tight leading-none">{stat.value}</div>
              <div
                className={`flex items-center gap-1 text-[12px] mt-2 font-medium ${
                  stat.up ? "text-success" : "text-destructive"
                }`}
              >
                {stat.up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                {stat.change} vs periodo anterior
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
