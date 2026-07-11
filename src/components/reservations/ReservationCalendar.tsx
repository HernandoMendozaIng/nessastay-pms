import { useState, useCallback, useRef, useMemo } from "react";
import { addDays, format, differenceInDays, startOfToday, isToday } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { GlassBadge } from "@/components/GlassCard";
import { HotelFloorMap } from "./HotelFloorMap";
import { cn } from "@/lib/utils";
import { Room, Reservation, ROOM_TYPE_LABELS, STATUS_COLORS, STATUS_LABELS } from "./types";
import { MOCK_ROOMS, MOCK_RESERVATIONS } from "@/services/reservations.service";
import { ReservationBlock } from "./ReservationBlock";
import { NewReservationDialog } from "./NewReservationDialog";
import { ReservationFilters } from "./ReservationFilters";
import { ReservationDetailSheet } from "./ReservationDetailSheet";
import { toast } from "sonner";

const DAYS_VISIBLE = 14;
const CELL_WIDTH = 80;
const ROW_HEIGHT = 48;

export function ReservationCalendar() {
  const [startDate, setStartDate] = useState(addDays(startOfToday(), -2));
  const [rooms] = useState<Room[]>(MOCK_ROOMS);
  const [reservations, setReservations] = useState<Reservation[]>(MOCK_RESERVATIONS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [prefillRoom, setPrefillRoom] = useState<string>();
  const [prefillDate, setPrefillDate] = useState<Date>();
  const dragRef = useRef<{ reservation: Reservation; offsetDays: number } | null>(null);
  const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [roomTypeFilter, setRoomTypeFilter] = useState("all");
  const [floorFilter, setFloorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const floors = useMemo(() => [...new Set(rooms.map((r) => r.floor))].sort(), [rooms]);

  const hasFilters = searchQuery !== "" || roomTypeFilter !== "all" || floorFilter !== "all" || statusFilter !== "all";

  const filteredRooms = useMemo(() => {
    let result = rooms;
    if (roomTypeFilter !== "all") result = result.filter((r) => r.type === roomTypeFilter);
    if (floorFilter !== "all") result = result.filter((r) => r.floor === Number(floorFilter));
    return result;
  }, [rooms, roomTypeFilter, floorFilter]);

  const filteredReservations = useMemo(() => {
    let result = reservations;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((r) => r.guestName.toLowerCase().includes(q));
    }
    if (statusFilter !== "all") result = result.filter((r) => r.status === statusFilter);
    return result;
  }, [reservations, searchQuery, statusFilter]);

  // Only show rooms that have matching reservations when searching by name or status
  const visibleRooms = useMemo(() => {
    if (!searchQuery && statusFilter === "all") return filteredRooms;
    const roomIdsWithRes = new Set(filteredReservations.map((r) => r.roomId));
    return filteredRooms.filter((r) => roomIdsWithRes.has(r.id));
  }, [filteredRooms, filteredReservations, searchQuery, statusFilter]);

  const displayRooms = (searchQuery || statusFilter !== "all") ? visibleRooms : filteredRooms;

  const dates = Array.from({ length: DAYS_VISIBLE }, (_, i) => addDays(startDate, i));

  const handlePrev = () => setStartDate((d) => addDays(d, -7));
  const handleNext = () => setStartDate((d) => addDays(d, 7));
  const handleToday = () => setStartDate(addDays(startOfToday(), -2));

  const handleDragStart = useCallback((e: React.DragEvent, reservation: Reservation) => {
    const cellX = e.clientX - (e.currentTarget as HTMLElement).getBoundingClientRect().left;
    const offsetDays = Math.floor(cellX / CELL_WIDTH);
    dragRef.current = { reservation, offsetDays };
    e.dataTransfer.effectAllowed = "move";
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, roomId: string, dayIndex: number) => {
    e.preventDefault();
    if (!dragRef.current) return;
    const { reservation, offsetDays } = dragRef.current;
    const duration = differenceInDays(reservation.checkOut, reservation.checkIn);
    const newCheckIn = addDays(startDate, dayIndex - offsetDays);
    const newCheckOut = addDays(newCheckIn, duration);
    setReservations((prev) =>
      prev.map((r) => r.id === reservation.id ? { ...r, roomId, checkIn: newCheckIn, checkOut: newCheckOut } : r)
    );
    dragRef.current = null;
    toast.success(`Reserva de ${reservation.guestName} movida`);
  }, [startDate]);

  const handleCellClick = (roomId: string, date: Date) => {
    const hasReservation = reservations.some(
      (r) => r.roomId === roomId && date >= r.checkIn && date < r.checkOut
    );
    if (hasReservation) return;
    setPrefillRoom(roomId);
    setPrefillDate(date);
    setDialogOpen(true);
  };

  const handleNewReservation = (data: Omit<Reservation, "id">) => {
    const newRes: Reservation = { ...data, id: `res-${Date.now()}` };
    setReservations((prev) => [...prev, newRes]);
    toast.success(`Reserva creada para ${data.guestName}`);
  };

  const handleReservationClick = (reservation: Reservation) => {
    setSelectedReservation(reservation);
    setDetailOpen(true);
  };

  const handleUpdateReservation = (updated: Reservation) => {
    setReservations((prev) => prev.map((r) => r.id === updated.id ? updated : r));
    setSelectedReservation(updated);
  };

  const handleDeleteReservation = (id: string) => {
    setReservations((prev) => prev.filter((r) => r.id !== id));
  };

  const clearFilters = () => {
    setSearchQuery(""); setRoomTypeFilter("all"); setFloorFilter("all"); setStatusFilter("all");
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" onClick={handlePrev} className="h-8 w-8 ios-rounded">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleToday} className="h-8 text-[12px] ios-pill">
            Hoy
          </Button>
          <Button variant="outline" size="icon" onClick={handleNext} className="h-8 w-8 ios-rounded">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="text-[13px] font-medium ml-2">
            {format(startDate, "d MMM", { locale: es })} — {format(addDays(startDate, DAYS_VISIBLE - 1), "d MMM yyyy", { locale: es })}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2">
            {(["checked-in", "confirmed", "pending", "checked-out"] as const).map((s) => (
              <div key={s} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <div className={cn("h-2.5 w-2.5 rounded-full", STATUS_COLORS[s].split(" ")[0])} />
                {STATUS_LABELS[s]}
              </div>
            ))}
          </div>
          <HotelFloorMap rooms={rooms} reservations={reservations} />
          <Button size="sm" className="h-8 text-[12px] ios-pill gap-1.5" onClick={() => { setPrefillRoom(undefined); setPrefillDate(undefined); setDialogOpen(true); }}>
            <Plus className="h-3.5 w-3.5" /> Nueva
          </Button>
        </div>
      </div>

      {/* Filters */}
      <ReservationFilters
        searchQuery={searchQuery} onSearchChange={setSearchQuery}
        roomTypeFilter={roomTypeFilter} onRoomTypeChange={setRoomTypeFilter}
        floorFilter={floorFilter} onFloorChange={setFloorFilter}
        statusFilter={statusFilter} onStatusChange={setStatusFilter}
        floors={floors} onClear={clearFilters} hasFilters={hasFilters}
      />

      {/* Calendar Grid */}
      <ScrollArea className="liquid-glass ios-rounded">
        <div className="min-w-fit">
          {/* Header row */}
          <div className="flex border-b border-border/40 sticky top-0 z-10 liquid-glass-subtle">
            <div className="w-[120px] min-w-[120px] px-3 py-2 text-[11px] font-semibold text-muted-foreground border-r border-border/30">
              Habitación
            </div>
            {dates.map((date) => (
              <div
                key={date.toISOString()}
                className={cn(
                  "text-center py-2 border-r border-border/20 text-[11px]",
                  isToday(date) && "bg-primary/10"
                )}
                style={{ width: CELL_WIDTH, minWidth: CELL_WIDTH }}
              >
                <div className="text-muted-foreground font-medium">{format(date, "EEE", { locale: es })}</div>
                <div className={cn("font-semibold", isToday(date) && "text-primary")}>{format(date, "d")}</div>
              </div>
            ))}
          </div>

          {/* Room rows */}
          {displayRooms.length === 0 && (
            <div className="text-center py-8 text-muted-foreground text-[13px]">
              No se encontraron habitaciones con los filtros aplicados.
            </div>
          )}
          {displayRooms.map((room) => {
            const roomReservations = filteredReservations.filter((r) => r.roomId === room.id);
            return (
              <div key={room.id} className="flex border-b border-border/20 group">
                <div className="w-[120px] min-w-[120px] px-3 flex items-center gap-2 border-r border-border/30 bg-background/30">
                  <div>
                    <div className="text-[13px] font-semibold">{room.name}</div>
                    <GlassBadge className="mt-0.5">{ROOM_TYPE_LABELS[room.type]}</GlassBadge>
                  </div>
                </div>
                <div className="relative" style={{ width: CELL_WIDTH * DAYS_VISIBLE, height: ROW_HEIGHT }}>
                  {dates.map((date, i) => (
                    <div
                      key={date.toISOString()}
                      className={cn(
                        "absolute top-0 border-r border-border/10 h-full hover:bg-primary/5 transition-colors cursor-pointer",
                        isToday(date) && "bg-primary/5"
                      )}
                      style={{ left: i * CELL_WIDTH, width: CELL_WIDTH }}
                      onClick={() => handleCellClick(room.id, date)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDrop(e, room.id, i)}
                    />
                  ))}
                  {roomReservations.map((res) => (
                    <ReservationBlock
                      key={res.id}
                      reservation={res}
                      startDate={startDate}
                      cellWidth={CELL_WIDTH}
                      onDragStart={handleDragStart}
                      onClick={handleReservationClick}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>

      <NewReservationDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        rooms={rooms}
        prefillRoomId={prefillRoom}
        prefillDate={prefillDate}
        onSave={handleNewReservation}
      />

      <ReservationDetailSheet
        reservation={selectedReservation}
        room={selectedReservation ? rooms.find((r) => r.id === selectedReservation.roomId) || null : null}
        rooms={rooms}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onUpdate={handleUpdateReservation}
        onDelete={handleDeleteReservation}
      />
    </div>
  );
}
