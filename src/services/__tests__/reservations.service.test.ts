import { describe, it, expect } from "vitest";
import {
  getRooms,
  getReservations,
  createReservation,
  updateReservationStatus,
  cancelReservation,
  hasOverlap,
} from "../reservations.service";
import { Reservation } from "@/components/reservations/types";

// Fechas deliberadamente lejanas: los datos mock de MOCK_RESERVATIONS están
// definidos como addDays(hoy, N) (ver reservations.service.ts), así que
// cualquier fecha cercana a "hoy" puede chocar por accidente con una reserva
// mock existente en la misma habitación. Marzo de 2027 no choca con ninguna.
function newReservationInput(overrides: Partial<Omit<Reservation, "id">> = {}): Omit<Reservation, "id"> {
  return {
    roomId: "r1",
    guestName: "Huésped de Prueba",
    checkIn: new Date("2027-03-01"),
    checkOut: new Date("2027-03-05"),
    status: "confirmed",
    country: "Colombia",
    adults: 1,
    children: 0,
    pets: 0,
    vehicles: 0,
    meals: { breakfast: false, lunch: false, dinner: false },
    ...overrides,
  };
}

describe("reservations.service — lecturas", () => {
  it("getRooms devuelve las 10 habitaciones mock", async () => {
    const rooms = await getRooms();
    expect(rooms).toHaveLength(10);
    expect(rooms.map((r) => r.id)).toContain("r1");
  });

  it("getReservations devuelve una copia, no la referencia interna (mutarla no afecta el estado global)", async () => {
    const first = await getReservations();
    const originalLength = first.length;
    first.push({ ...newReservationInput(), id: "not-real" });

    const second = await getReservations();
    expect(second).toHaveLength(originalLength);
  });

  it("getReservations incluye los datos mock originales", async () => {
    const reservations = await getReservations();
    expect(reservations.some((r) => r.id === "res1")).toBe(true);
  });
});

describe("reservations.service — createReservation (sin conflicto)", () => {
  it("crea una reservación con un id generado y la agrega al inicio de la lista", async () => {
    const result = await createReservation(newReservationInput({ guestName: "Nuevo Huésped QA" }));

    expect(result.success).toBe(true);
    expect(result.reservation?.id).toMatch(/^res[0-9a-f-]{36}$/);
    expect(result.reservation?.guestName).toBe("Nuevo Huésped QA");

    const all = await getReservations();
    expect(all[0].id).toBe(result.reservation?.id);
  });

  it("regresión AUD-013: dos creaciones en el mismo tick, en habitaciones distintas, no colisionan en el id", async () => {
    const [a, b] = await Promise.all([
      createReservation(newReservationInput({ roomId: "r9", guestName: "Regresión A" })),
      createReservation(newReservationInput({ roomId: "r10", guestName: "Regresión B" })),
    ]);
    expect(a.success).toBe(true);
    expect(b.success).toBe(true);
    expect(a.reservation?.id).not.toBe(b.reservation?.id);
  });
});

describe("reservations.service — updateReservationStatus / cancelReservation", () => {
  it("actualiza el estado de una reservación existente", async () => {
    const { reservation } = await createReservation(
      newReservationInput({ roomId: "r2", guestName: "Para Actualizar" })
    );
    const ok = await updateReservationStatus(reservation!.id, "checked-in");
    expect(ok).toBe(true);

    const all = await getReservations();
    const updated = all.find((r) => r.id === reservation!.id);
    expect(updated?.status).toBe("checked-in");
  });

  it("retorna false al intentar actualizar una reservación que no existe", async () => {
    const ok = await updateReservationStatus("no-existe", "checked-in");
    expect(ok).toBe(false);
  });

  it("cancelReservation cambia el estado a 'canceled'", async () => {
    const { reservation } = await createReservation(
      newReservationInput({ roomId: "r3", guestName: "Para Cancelar" })
    );
    const ok = await cancelReservation(reservation!.id);
    expect(ok).toBe(true);

    const all = await getReservations();
    const canceled = all.find((r) => r.id === reservation!.id);
    expect(canceled?.status).toBe("canceled");
  });
});

describe("hasOverlap — función pura (AUD-012)", () => {
  const existing: Reservation[] = [
    {
      id: "e1",
      roomId: "rX",
      guestName: "Existente",
      checkIn: new Date("2026-11-10"),
      checkOut: new Date("2026-11-15"),
      status: "confirmed",
      adults: 1,
      children: 0,
      pets: 0,
      vehicles: 0,
      meals: { breakfast: false, lunch: false, dinner: false },
    },
  ];

  it("detecta un solapamiento exacto (mismas fechas)", () => {
    expect(hasOverlap("rX", new Date("2026-11-10"), new Date("2026-11-15"), existing)).toBe(true);
  });

  it("detecta un solapamiento parcial (empieza antes, termina en medio)", () => {
    expect(hasOverlap("rX", new Date("2026-11-08"), new Date("2026-11-12"), existing)).toBe(true);
  });

  it("detecta un solapamiento parcial (empieza en medio, termina después)", () => {
    expect(hasOverlap("rX", new Date("2026-11-12"), new Date("2026-11-20"), existing)).toBe(true);
  });

  it("detecta un rango que envuelve por completo a otra reservación existente", () => {
    expect(hasOverlap("rX", new Date("2026-11-01"), new Date("2026-11-30"), existing)).toBe(true);
  });

  it("NO marca conflicto si es una habitación distinta con las mismas fechas", () => {
    expect(hasOverlap("rY", new Date("2026-11-10"), new Date("2026-11-15"), existing)).toBe(false);
  });

  it("NO marca conflicto si las fechas no se tocan", () => {
    expect(hasOverlap("rX", new Date("2026-12-01"), new Date("2026-12-05"), existing)).toBe(false);
  });

  it("NO marca conflicto cuando el check-out nuevo coincide con el check-in existente (mismo día, cuartos que rotan)", () => {
    expect(hasOverlap("rX", new Date("2026-11-05"), new Date("2026-11-10"), existing)).toBe(false);
  });

  it("NO marca conflicto cuando el check-in nuevo coincide con el check-out existente (mismo día, cuartos que rotan)", () => {
    expect(hasOverlap("rX", new Date("2026-11-15"), new Date("2026-11-20"), existing)).toBe(false);
  });

  it("NO cuenta una reservación cancelada como ocupación", () => {
    const canceled: Reservation[] = [{ ...existing[0], status: "canceled" }];
    expect(hasOverlap("rX", new Date("2026-11-10"), new Date("2026-11-15"), canceled)).toBe(false);
  });

  it("ignora la propia reservación cuando se pasa excludeReservationId (para futuras ediciones de fecha)", () => {
    expect(
      hasOverlap("rX", new Date("2026-11-10"), new Date("2026-11-15"), existing, "e1")
    ).toBe(false);
  });
});

describe("createReservation — rechaza solapamientos (AUD-012, corregido)", () => {
  it("rechaza una segunda reservación para la misma habitación con fechas que se solapan", async () => {
    const roomId = "r1";
    const first = await createReservation(
      newReservationInput({
        roomId,
        guestName: "Reserva A — AUD-012",
        checkIn: new Date("2026-10-10"),
        checkOut: new Date("2026-10-15"),
      })
    );
    expect(first.success).toBe(true);

    const second = await createReservation(
      newReservationInput({
        roomId,
        guestName: "Reserva B — AUD-012 (debe rechazarse)",
        checkIn: new Date("2026-10-10"),
        checkOut: new Date("2026-10-15"),
      })
    );

    expect(second.success).toBe(false);
    expect(second.reservation).toBeUndefined();
    expect(second.error).toMatch(/solapa/i);

    // La segunda reserva nunca debe haber quedado registrada.
    const all = await getReservations();
    expect(all.some((r) => r.guestName === "Reserva B — AUD-012 (debe rechazarse)")).toBe(false);
  });

  it("permite reservar la misma habitación para fechas que NO se solapan", async () => {
    const roomId = "r6";
    const first = await createReservation(
      newReservationInput({
        roomId,
        guestName: "Estadía 1",
        checkIn: new Date("2026-12-01"),
        checkOut: new Date("2026-12-05"),
      })
    );
    expect(first.success).toBe(true);

    const second = await createReservation(
      newReservationInput({
        roomId,
        guestName: "Estadía 2 (empieza el día que la otra termina)",
        checkIn: new Date("2026-12-05"),
        checkOut: new Date("2026-12-10"),
      })
    );
    expect(second.success).toBe(true);
  });

  it("permite reservar la misma habitación y fechas si la reservación existente está cancelada", async () => {
    const roomId = "r7";
    const first = await createReservation(
      newReservationInput({
        roomId,
        guestName: "Se va a cancelar",
        checkIn: new Date("2027-01-10"),
        checkOut: new Date("2027-01-15"),
      })
    );
    expect(first.success).toBe(true);
    await cancelReservation(first.reservation!.id);

    const second = await createReservation(
      newReservationInput({
        roomId,
        guestName: "Reemplaza a la cancelada",
        checkIn: new Date("2027-01-10"),
        checkOut: new Date("2027-01-15"),
      })
    );
    expect(second.success).toBe(true);
  });
});
