import { describe, it, expect } from "vitest";
import {
  getCleaningStates,
  updateCleaningState,
  assignRoom,
  markReadyForInspection,
  approveInspection,
} from "../housekeeping.service";

describe("housekeeping.service — lecturas", () => {
  it("getCleaningStates devuelve los 10 estados mock", async () => {
    const states = await getCleaningStates();
    expect(states).toHaveLength(10);
  });

  it("devuelve una copia — mutarla no afecta el estado interno", async () => {
    const first = await getCleaningStates();
    first.pop();
    const second = await getCleaningStates();
    expect(second).toHaveLength(10);
  });
});

describe("housekeeping.service — updateCleaningState", () => {
  it("actualiza el estado y notas de una habitación existente, y refresca lastUpdated", async () => {
    const before = (await getCleaningStates()).find((r) => r.roomId === "rm1")!;
    const ok = await updateCleaningState("rm1", { status: "clean", notes: "Revisado por QA" });
    expect(ok).toBe(true);

    const after = (await getCleaningStates()).find((r) => r.roomId === "rm1")!;
    expect(after.status).toBe("clean");
    expect(after.notes).toBe("Revisado por QA");
    expect(after.lastUpdated.getTime()).toBeGreaterThanOrEqual(before.lastUpdated.getTime());
  });

  it("retorna false para una habitación que no existe", async () => {
    const ok = await updateCleaningState("no-existe", { status: "clean" });
    expect(ok).toBe(false);
  });
});

describe("housekeeping.service — flujo operativo (asignar → inspección → aprobar)", () => {
  it("assignRoom asigna la habitación y la pone en in_progress", async () => {
    const ok = await assignRoom("rm2", "u3");
    expect(ok).toBe(true);

    const state = (await getCleaningStates()).find((r) => r.roomId === "rm2")!;
    expect(state.status).toBe("in_progress");
    expect(state.assignedTo).toBe("u3");
  });

  it("markReadyForInspection marca la habitación como lista para inspección", async () => {
    await assignRoom("rm5", "u3");
    const ok = await markReadyForInspection("rm5");
    expect(ok).toBe(true);

    const state = (await getCleaningStates()).find((r) => r.roomId === "rm5")!;
    expect(state.status).toBe("inspecting");
  });

  it("approveInspection marca la habitación como limpia y libera la asignación", async () => {
    await assignRoom("rm6", "u3");
    await markReadyForInspection("rm6");
    const ok = await approveInspection("rm6");
    expect(ok).toBe(true);

    const state = (await getCleaningStates()).find((r) => r.roomId === "rm6")!;
    expect(state.status).toBe("clean");
    expect(state.assignedTo).toBeUndefined();
  });
});
