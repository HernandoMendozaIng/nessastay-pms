// ============================================================
// NessaStay PMS — Report Filters Panel (20 smart filters)
// ============================================================
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ReportFilters, DEFAULT_FILTERS, DateRangePreset } from "@/lib/types/reports";
import { Calendar, RotateCcw, Filter } from "lucide-react";

interface ReportFiltersProps {
  filters: ReportFilters;
  onChange: (filters: ReportFilters) => void;
  onApply: () => void;
}

const DATE_PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "today", label: "Hoy" },
  { value: "week", label: "Esta Semana" },
  { value: "month", label: "Este Mes" },
  { value: "year", label: "Este Año" },
  { value: "custom", label: "Personalizado" },
];

const SHIFTS = [
  { value: "", label: "Todos los Turnos" },
  { value: "morning", label: "Mañana (06:00 - 14:00)" },
  { value: "afternoon", label: "Tarde (14:00 - 22:00)" },
  { value: "night", label: "Noche (22:00 - 06:00)" },
];

const CHANNELS = ["Todos", "Directa (Web/App)", "Booking.com", "Expedia", "Airbnb", "Hotels.com", "Agencia de Viajes", "Corporativa", "Grupo", "Walk-In", "Teléfono"];
const PAYMENT_METHODS = ["Todos", "Efectivo", "Tarjeta Débito", "Tarjeta Crédito", "Transferencia Bancaria", "PSE", "Nequi", "Daviplata", "Cargo a Habitación", "OTA (Prepago)"];
const ROOM_TYPES = ["Todos", "Habitación Estándar Simple", "Habitación Estándar Doble", "Habitación Doble Superior", "Habitación Triple", "Suite Junior", "Suite Ejecutiva", "Suite Presidencial", "Habitación Familiar"];
const COUNTRIES = ["Todos", "Colombia", "Venezuela", "Ecuador", "Perú", "México", "España", "Estados Unidos", "Francia", "Argentina", "Brasil", "Chile"];

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">{label}</Label>
      {children}
    </div>
  );
}

function SelectFilter({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      className="w-full h-8 rounded-lg border border-border/50 bg-background/60 px-2 text-[12px] text-foreground focus:outline-none focus:border-primary/50 transition-colors"
    >
      {options.map(o => <option key={o} value={o === "Todos" ? "" : o}>{o}</option>)}
    </select>
  );
}

export function ReportFiltersPanel({ filters, onChange, onApply }: ReportFiltersProps) {
  const update = (partial: Partial<ReportFilters>) => onChange({ ...filters, ...partial });

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-4 shrink-0">
        <Filter className="h-4 w-4 text-primary" />
        <h3 className="text-[13px] font-semibold">Filtros Inteligentes</h3>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-4 pr-2 pb-4">
          {/* Date Range */}
          <div className="p-3 rounded-xl bg-primary/5 border border-primary/20 space-y-3">
            <Label className="text-[11px] font-semibold text-primary uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Período
            </Label>
            <div className="grid grid-cols-3 gap-1">
              {DATE_PRESETS.slice(0, 4).map(p => (
                <button
                  key={p.value}
                  onClick={() => update({ datePreset: p.value })}
                  className={`py-1.5 text-[11px] rounded-lg font-medium transition-all ${
                    filters.datePreset === p.value
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/50 hover:bg-muted text-muted-foreground"
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <button
                onClick={() => update({ datePreset: "custom" })}
                className={`py-1.5 text-[11px] rounded-lg font-medium transition-all col-span-2 ${
                  filters.datePreset === "custom"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted/50 hover:bg-muted text-muted-foreground"
                }`}
              >
                Personalizado
              </button>
            </div>
            {filters.datePreset === "custom" && (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Desde</Label>
                  <Input type="date" value={filters.dateFrom || ""} onChange={e => update({ dateFrom: e.target.value })}
                    className="h-7 text-[11px] rounded-lg" />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">Hasta</Label>
                  <Input type="date" value={filters.dateTo || ""} onChange={e => update({ dateTo: e.target.value })}
                    className="h-7 text-[11px] rounded-lg" />
                </div>
              </div>
            )}
          </div>

          {/* Operational Filters */}
          <FilterRow label="Turno">
            <SelectFilter value={filters.shift || ""} onChange={v => update({ shift: v as ReportFilters["shift"] })}
              options={SHIFTS.map(s => s.label)} />
          </FilterRow>

          <FilterRow label="Canal de Distribución">
            <SelectFilter value={filters.channel || ""} onChange={v => update({ channel: v })} options={CHANNELS} />
          </FilterRow>

          <FilterRow label="Forma de Pago">
            <SelectFilter value={filters.paymentMethod || ""} onChange={v => update({ paymentMethod: v })} options={PAYMENT_METHODS} />
          </FilterRow>

          <FilterRow label="Tipo de Habitación">
            <SelectFilter value={filters.roomType || ""} onChange={v => update({ roomType: v })} options={ROOM_TYPES} />
          </FilterRow>

          <FilterRow label="N° de Habitación">
            <Input placeholder="Ej: 201, Suite 501..." value={filters.roomId || ""} onChange={e => update({ roomId: e.target.value })}
              className="h-8 text-[12px] rounded-lg" />
          </FilterRow>

          <FilterRow label="Estado">
            <SelectFilter value={filters.status || ""} onChange={v => update({ status: v })}
              options={["Todos", "Confirmada", "Pendiente", "Cancelada", "No Show", "Check-In", "Check-Out", "En Casa"]} />
          </FilterRow>

          <FilterRow label="Recepcionista">
            <Input placeholder="Nombre del recepcionista..." value={filters.receptionistId || ""}
              onChange={e => update({ receptionistId: e.target.value })} className="h-8 text-[12px] rounded-lg" />
          </FilterRow>

          <FilterRow label="Cajero">
            <Input placeholder="Nombre del cajero..." value={filters.cashierId || ""}
              onChange={e => update({ cashierId: e.target.value })} className="h-8 text-[12px] rounded-lg" />
          </FilterRow>

          <FilterRow label="País / Procedencia">
            <SelectFilter value={filters.country || ""} onChange={v => update({ country: v })} options={COUNTRIES} />
          </FilterRow>

          <FilterRow label="Nacionalidad">
            <SelectFilter value={filters.nationality || ""} onChange={v => update({ nationality: v })} options={COUNTRIES} />
          </FilterRow>

          <FilterRow label="Cliente / Empresa">
            <Input placeholder="Nombre del cliente o empresa..." value={filters.clientId || ""}
              onChange={e => update({ clientId: e.target.value })} className="h-8 text-[12px] rounded-lg" />
          </FilterRow>
        </div>
      </ScrollArea>

      {/* Actions */}
      <div className="space-y-2 pt-3 border-t border-border/40 shrink-0">
        <Button onClick={onApply} className="w-full h-9 text-[13px] font-medium">
          Aplicar Filtros
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onChange(DEFAULT_FILTERS)}
          className="w-full h-8 text-[12px] text-muted-foreground gap-2">
          <RotateCcw className="h-3.5 w-3.5" /> Limpiar Filtros
        </Button>
      </div>
    </div>
  );
}
