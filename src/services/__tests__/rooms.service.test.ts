import { describe, it, expect } from "vitest";
import { createRoom, createRate } from "../rooms.service";
import { HotelRoom, RoomRate } from "@/lib/types/auth";

describe("rooms.service — regresión AUD-013 (colisión de ids con Date.now())", () => {
  it("createRoom: dos creaciones en el mismo tick no colisionan en el id", async () => {
    const input: Omit<HotelRoom, "id"> = {
      propertyId: "p1",
      number: "999",
      type: "single",
      floor: 9,
      active: true,
    };
    const [a, b] = await Promise.all([createRoom(input), createRoom(input)]);
    expect(a.id).not.toBe(b.id);
    expect(a.id).toMatch(/^rm[0-9a-f-]{36}$/);
  });

  it("createRate: dos creaciones en el mismo tick no colisionan en el id", async () => {
    const input: Omit<RoomRate, "id"> = {
      propertyId: "p1",
      name: "Tarifa de prueba",
      type: "base",
      amount: 100000,
      roomTypes: ["single"],
      active: true,
    };
    const [a, b] = await Promise.all([createRate(input), createRate(input)]);
    expect(a.id).not.toBe(b.id);
    expect(a.id).toMatch(/^rate[0-9a-f-]{36}$/);
  });
});
