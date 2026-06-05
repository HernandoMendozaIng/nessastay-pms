import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROOM_TYPE_LABELS, STATUS_LABELS, Room, Reservation } from "./types";

interface ReservationFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  roomTypeFilter: string;
  onRoomTypeChange: (value: string) => void;
  floorFilter: string;
  onFloorChange: (value: string) => void;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  floors: number[];
  onClear: () => void;
  hasFilters: boolean;
}

export function ReservationFilters({
  searchQuery, onSearchChange,
  roomTypeFilter, onRoomTypeChange,
  floorFilter, onFloorChange,
  statusFilter, onStatusChange,
  floors, onClear, hasFilters,
}: ReservationFiltersProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input
          placeholder="Buscar huésped..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8 h-8 w-[180px] text-[12px] ios-rounded"
        />
      </div>
      <Select value={roomTypeFilter} onValueChange={onRoomTypeChange}>
        <SelectTrigger className="h-8 w-[130px] text-[12px] ios-rounded">
          <SelectValue placeholder="Tipo hab." />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los tipos</SelectItem>
          {(Object.entries(ROOM_TYPE_LABELS) as [Room["type"], string][]).map(([k, v]) => (
            <SelectItem key={k} value={k}>{v}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={floorFilter} onValueChange={onFloorChange}>
        <SelectTrigger className="h-8 w-[110px] text-[12px] ios-rounded">
          <SelectValue placeholder="Piso" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos los pisos</SelectItem>
          {floors.map((f) => (
            <SelectItem key={f} value={String(f)}>Piso {f}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={statusFilter} onValueChange={onStatusChange}>
        <SelectTrigger className="h-8 w-[130px] text-[12px] ios-rounded">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          {(Object.entries(STATUS_LABELS) as [Reservation["status"], string][]).map(([k, v]) => (
            <SelectItem key={k} value={k}>{v}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hasFilters && (
        <Button variant="ghost" size="sm" className="h-8 text-[12px] gap-1" onClick={onClear}>
          <X className="h-3.5 w-3.5" /> Limpiar
        </Button>
      )}
    </div>
  );
}
