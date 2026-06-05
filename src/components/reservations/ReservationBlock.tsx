import { Reservation, STATUS_COLORS, STATUS_LABELS } from "./types";
import { differenceInDays } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ReservationBlockProps {
  reservation: Reservation;
  startDate: Date;
  cellWidth: number;
  onDragStart: (e: React.DragEvent, reservation: Reservation) => void;
  onClick: (reservation: Reservation) => void;
}

export function ReservationBlock({
  reservation,
  startDate,
  cellWidth,
  onDragStart,
  onClick,
}: ReservationBlockProps) {
  const offsetDays = differenceInDays(reservation.checkIn, startDate);
  const durationDays = differenceInDays(reservation.checkOut, reservation.checkIn);

  if (offsetDays + durationDays < 0 || offsetDays > 14) return null;

  const clampedStart = Math.max(offsetDays, 0);
  const clampedEnd = Math.min(offsetDays + durationDays, 14);
  const visibleDays = clampedEnd - clampedStart;

  if (visibleDays <= 0) return null;

  const left = clampedStart * cellWidth;
  const width = visibleDays * cellWidth - 4;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          draggable
          onDragStart={(e) => onDragStart(e, reservation)}
          onClick={() => onClick(reservation)}
          className={cn(
            "absolute top-1 h-[calc(100%-8px)] rounded-lg border cursor-grab active:cursor-grabbing",
            "flex items-center px-2 text-[11px] font-medium text-white truncate",
            "transition-shadow hover:shadow-md hover:brightness-110 select-none",
            STATUS_COLORS[reservation.status]
          )}
          style={{ left: `${left}px`, width: `${width}px` }}
        >
          {width > 60 && (
            <span className="truncate">{reservation.guestName}</span>
          )}
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        <p className="font-semibold">{reservation.guestName}</p>
        <p className="text-muted-foreground">{STATUS_LABELS[reservation.status]}</p>
      </TooltipContent>
    </Tooltip>
  );
}
