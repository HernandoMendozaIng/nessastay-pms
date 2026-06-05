import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type TimeFilter = "hoy" | "semana" | "mes";

interface DashboardFilterProps {
  value: TimeFilter;
  onChange: (value: TimeFilter) => void;
}

export function DashboardFilter({ value, onChange }: DashboardFilterProps) {
  return (
    <div className="flex justify-end mb-6">
      <Tabs value={value} onValueChange={(val) => onChange(val as TimeFilter)} className="w-[300px] sm:w-[400px]">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="hoy">Hoy</TabsTrigger>
          <TabsTrigger value="semana">Esta Semana</TabsTrigger>
          <TabsTrigger value="mes">Este Mes</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
