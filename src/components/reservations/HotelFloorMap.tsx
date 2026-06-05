import { useState, useMemo, useRef, useEffect, MouseEvent as ReactMouseEvent, WheelEvent as ReactWheelEvent } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Map, User, Utensils, Car, PawPrint, Baby, ZoomIn, ZoomOut, Maximize } from "lucide-react";
import { Room, Reservation, ROOM_TYPE_LABELS } from "./types";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";

const FIXED_STATUS: Record<string, { label: string; hex: string; bg: string; border: string; text: string }> = {
  available: { label: "Disponible", hex: "#22C55E", bg: "rgba(34,197,94,0.18)", border: "rgba(34,197,94,0.5)", text: "#16A34A" },
  reserved: { label: "Reservada", hex: "#3B82F6", bg: "rgba(59,130,246,0.18)", border: "rgba(59,130,246,0.5)", text: "#2563EB" },
  occupied: { label: "Ocupada", hex: "#F97316", bg: "rgba(249,115,22,0.18)", border: "rgba(249,115,22,0.5)", text: "#EA580C" },
  dirty: { label: "Ocupada (limpiar)", hex: "#EF4444", bg: "rgba(239,68,68,0.18)", border: "rgba(239,68,68,0.5)", text: "#DC2626" },
  "dirty-free": { label: "Libre (limpiar)", hex: "#F59E0B", bg: "rgba(245,158,11,0.18)", border: "rgba(245,158,11,0.5)", text: "#D97706" },
};

type RoomStatus = keyof typeof FIXED_STATUS;
const DIRTY_ROOMS = new Set(["r3", "r5", "r9"]);

function getRoomStatus(room: Room, reservations: Reservation[]): { status: RoomStatus; reservation?: Reservation } {
  const now = new Date();
  const activeRes = reservations.find(
    (r) => r.roomId === room.id && r.status === "checked-in" && r.checkIn <= now && r.checkOut >= now
  );
  if (activeRes) return { status: DIRTY_ROOMS.has(room.id) ? "dirty" : "occupied", reservation: activeRes };
  const futureRes = reservations.find(
    (r) => r.roomId === room.id && (r.status === "confirmed" || r.status === "pending") && r.checkIn > now
  );
  if (futureRes) return { status: "reserved", reservation: futureRes };
  if (DIRTY_ROOMS.has(room.id)) return { status: "dirty-free" };
  return { status: "available" };
}

function RoomNode({ room, status, reservation }: { room: Room; status: RoomStatus; reservation?: Reservation }) {
  const s = FIXED_STATUS[status];
  const isForeign = reservation && reservation.country && reservation.country !== "Perú";

  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <div
          className="relative cursor-pointer transition-colors duration-200 flex flex-col justify-center items-center select-none"
          style={{
            width: 100, height: 80,
            background: s.bg, border: `2px solid ${s.border}`,
            boxShadow: `inset 0 0 10px rgba(0,0,0,0.02)`
          }}
        >
          {/* Room number */}
          <div className="text-[16px] font-bold" style={{ color: s.text }}>{room.name}</div>
          <div className="text-[10px] text-muted-foreground opacity-80">{ROOM_TYPE_LABELS[room.type]}</div>
          
          {reservation && (
            <div className="absolute top-1 right-1">
              <User className="h-3 w-3" style={{ color: s.text }} />
            </div>
          )}
          {/* Door indicator */}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-6 h-2 rounded-t-full bg-background border-t-2 border-l-2 border-r-2" style={{ borderColor: s.border }} />
        </div>
      </HoverCardTrigger>
      <HoverCardContent side="top" className="w-64 p-3 space-y-2 z-[60]">
        <div className="flex items-center justify-between">
          <span className="font-bold text-sm">Hab. {room.name}</span>
          <span className="text-[11px] px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: s.bg, color: s.text, border: `1px solid ${s.border}` }}>
            {s.label}
          </span>
        </div>
        <div className="text-[11px] text-muted-foreground">{ROOM_TYPE_LABELS[room.type]} · Piso {room.floor}</div>
        
        {reservation && (
          <div className="space-y-2 pt-2 border-t border-border/40">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-1.5 text-[12px]">
                  <User className="h-3 w-3 text-muted-foreground" />
                  <span className="font-medium text-foreground">{reservation.guestName}</span>
                </div>
                {reservation.country && <div className="text-[10px] text-muted-foreground ml-4.5 pl-1.5">{reservation.country}</div>}
              </div>
            </div>

            <div className="text-[11px] text-muted-foreground bg-muted/40 p-1.5 rounded-lg border border-border/40">
              <span className="font-medium">Check-in:</span> {format(reservation.checkIn, "d MMM", { locale: es })}<br/>
              <span className="font-medium">Check-out:</span> {format(reservation.checkOut, "d MMM", { locale: es })}
            </div>

            <div className="flex items-center gap-2 text-[11px] text-muted-foreground flex-wrap">
              <span className="flex items-center gap-0.5" title="Adultos"><User className="h-3 w-3" />{reservation.adults}</span>
              {reservation.children > 0 && <span className="flex items-center gap-0.5" title="Niños"><Baby className="h-3 w-3" />{reservation.children}</span>}
              {reservation.vehicles > 0 && <span className="flex items-center gap-0.5" title="Vehículos"><Car className="h-3 w-3" />{reservation.vehicles}</span>}
              {(reservation.meals.breakfast || reservation.meals.lunch || reservation.meals.dinner) && (
                <span className="flex items-center gap-0.5 text-primary" title="Plan de Alimentación">
                  <Utensils className="h-3 w-3" />
                </span>
              )}
            </div>
            
            {isForeign && (
              <Button size="sm" variant="outline" className="w-full text-[11px] h-7 border-blue-500/30 text-blue-600 bg-blue-500/5 hover:bg-blue-500/10 mt-2" onClick={() => window.open('https://sire.migraciones.gob.pe/', '_blank')}>
                SIRE Registro (Extranjero)
              </Button>
            )}
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  );
}

interface HotelFloorMapProps {
  rooms: Room[];
  reservations: Reservation[];
}

export function HotelFloorMap({ rooms, reservations }: HotelFloorMapProps) {
  const [selectedFloor, setSelectedFloor] = useState<string>("all");
  const [statusFilters, setStatusFilters] = useState<Set<RoomStatus>>(new Set(["available", "reserved", "occupied", "dirty", "dirty-free"]));

  const floors = useMemo(() => [...new Set(rooms.map((r) => r.floor))].sort(), [rooms]);

  const roomsWithStatus = useMemo(() =>
    rooms.map((room) => ({ room, ...getRoomStatus(room, reservations) })),
    [rooms, reservations]
  );

  const filteredRooms = useMemo(() => {
    let result = roomsWithStatus;
    if (selectedFloor !== "all") result = result.filter((r) => r.room.floor === Number(selectedFloor));
    result = result.filter((r) => statusFilters.has(r.status));
    return result;
  }, [roomsWithStatus, selectedFloor, statusFilters]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    const base = selectedFloor === "all" ? roomsWithStatus : roomsWithStatus.filter((r) => r.room.floor === Number(selectedFloor));
    Object.keys(FIXED_STATUS).forEach((k) => { c[k] = base.filter((r) => r.status === k).length; });
    return c;
  }, [roomsWithStatus, selectedFloor]);

  const grouped = useMemo(() => {
    const map: Record<number, typeof filteredRooms> = {};
    filteredRooms.forEach((r) => {
      const f = r.room.floor;
      if (!map[f]) map[f] = [];
      map[f].push(r);
    });
    return Object.entries(map).map(([k, v]) => [Number(k), v] as [number, typeof filteredRooms]).sort((a, b) => a[0] - b[0]);
  }, [filteredRooms]);

  const toggleStatus = (s: RoomStatus) => {
    setStatusFilters((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s); else next.add(s);
      return next;
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 text-[12px] ios-pill gap-1.5">
          <Map className="h-3.5 w-3.5" /> Mapa 2D
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader className="shrink-0 p-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Map className="h-5 w-5" style={{ color: FIXED_STATUS.available.hex }} />
            Mapa del Hotel
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 flex flex-col gap-4 flex-1 min-h-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-3 flex-wrap shrink-0">
            <div className="flex gap-3">
              <Select value={selectedFloor} onValueChange={setSelectedFloor}>
                <SelectTrigger className="w-[140px] h-8 text-[12px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos los pisos</SelectItem>
                  {floors.map((f) => (
                    <SelectItem key={f} value={String(f)}>Piso {f}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Status filters */}
              <div className="flex items-center gap-2 flex-wrap">
                {(Object.entries(FIXED_STATUS) as [RoomStatus, typeof FIXED_STATUS[string]][]).map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => toggleStatus(key)}
                    className={cn(
                      "flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-md transition-all border font-medium",
                      statusFilters.has(key) ? "opacity-100" : "opacity-40 hover:opacity-60"
                    )}
                    style={{
                      borderColor: val.border,
                      backgroundColor: statusFilters.has(key) ? val.bg : "transparent",
                      color: val.text
                    }}
                  >
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: val.hex }} />
                    <span>{val.label}</span>
                    <span className="opacity-60">({counts[key] || 0})</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 2D Flat Map Area */}
          <div className="flex-1 min-h-[500px] border border-border/40 bg-[#f4f4f5] dark:bg-[#09090b] rounded-xl overflow-hidden relative p-8">
            {/* Architectural Grid pattern */}
            <div className="absolute top-0 left-0 w-[500%] h-[500%] opacity-[0.03] dark:opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

            <div className="flex flex-wrap items-start justify-center gap-12 relative z-10 w-full">
              {grouped.map(([floor, floorRooms]) => {
                const leftSide = floorRooms.filter((_, i) => i % 2 === 0);
                const rightSide = floorRooms.filter((_, i) => i % 2 === 1);
                const corridorWidth = Math.max(leftSide.length, rightSide.length) * 104;

                return (
                  <div key={floor} className="flex flex-col items-center bg-background/50 p-6 rounded-2xl border border-border/60 shadow-sm backdrop-blur-sm">
                    <div className="text-[14px] font-bold text-muted-foreground uppercase tracking-widest mb-4">
                      Piso {floor}
                    </div>
                    
                    <div className="flex gap-1">
                      {leftSide.map(({ room, status, reservation }) => (
                        <RoomNode key={room.id} room={room} status={status} reservation={reservation} />
                      ))}
                    </div>

                    <div 
                      className="h-10 my-1 bg-muted/30 border-y border-dashed border-border/60 flex items-center justify-center relative w-full"
                      style={{ minWidth: corridorWidth > 0 ? corridorWidth : 200 }}
                    >
                       <span className="text-[10px] text-muted-foreground/60 uppercase tracking-[0.3em]">Pasillo</span>
                    </div>

                    <div className="flex gap-1">
                      {rightSide.map(({ room, status, reservation }) => (
                        <RoomNode key={room.id} room={room} status={status} reservation={reservation} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
