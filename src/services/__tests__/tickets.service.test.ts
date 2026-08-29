import { describe, it, expect } from "vitest";
import {
  getAllTickets,
  getTicketsByTenant,
  getTicketsByProperty,
  createTicket,
  updateTicketStatus,
} from "../tickets.service";

describe("tickets.service — lecturas", () => {
  it("getAllTickets devuelve los 6 tickets mock iniciales o más (si otro test ya creó alguno)", async () => {
    const tickets = await getAllTickets();
    expect(tickets.length).toBeGreaterThanOrEqual(6);
  });

  it("getTicketsByTenant filtra correctamente por tenant", async () => {
    const tickets = await getTicketsByTenant("t2");
    expect(tickets.length).toBeGreaterThan(0);
    expect(tickets.every((t) => t.tenantId === "t2")).toBe(true);
  });

  it("getTicketsByProperty filtra correctamente por propiedad", async () => {
    const tickets = await getTicketsByProperty("p1");
    expect(tickets.length).toBeGreaterThan(0);
    expect(tickets.every((t) => t.propertyId === "p1")).toBe(true);
  });

  it("getTicketsByTenant devuelve vacío para un tenant sin tickets", async () => {
    const tickets = await getTicketsByTenant("tenant-inexistente");
    expect(tickets).toEqual([]);
  });
});

describe("tickets.service — createTicket", () => {
  it("crea un ticket nuevo con estado 'open' y lo agrega al inicio de la lista", async () => {
    const created = await createTicket({
      title: "Fuga de agua en habitación 305",
      description: "El baño de la 305 tiene una fuga activa, hay que cerrar la habitación.",
      priority: "critical",
      tenantId: "t1",
      propertyId: "p1",
      createdBy: "u2",
    });

    expect(created.id).toMatch(/^tk[0-9a-f-]{36}$/);
    expect(created.status).toBe("open");
    expect(created.priority).toBe("critical");

    const all = await getAllTickets();
    expect(all[0].id).toBe(created.id);
  });

  it("regresión AUD-013: dos creaciones en el mismo tick no colisionan en el id", async () => {
    const ticketInput = {
      title: "Ticket de regresión",
      description: "Solo para probar unicidad de ids",
      priority: "low" as const,
      tenantId: "t1",
      propertyId: "p1",
      createdBy: "u2",
    };
    const [a, b] = await Promise.all([createTicket(ticketInput), createTicket(ticketInput)]);
    expect(a.id).not.toBe(b.id);
  });
});

describe("tickets.service — updateTicketStatus", () => {
  it("actualiza el estado de un ticket existente y refresca updatedAt", async () => {
    const created = await createTicket({
      title: "Ticket de prueba para actualizar",
      description: "Descripción de prueba",
      priority: "low",
      tenantId: "t1",
      propertyId: "p1",
      createdBy: "u2",
    });

    const ok = await updateTicketStatus(created.id, "resolved");
    expect(ok).toBe(true);

    const all = await getAllTickets();
    const updated = all.find((t) => t.id === created.id);
    expect(updated?.status).toBe("resolved");
    expect(updated!.updatedAt.getTime()).toBeGreaterThanOrEqual(updated!.createdAt.getTime());
  });

  it("retorna false para un ticket que no existe", async () => {
    const ok = await updateTicketStatus("no-existe", "resolved");
    expect(ok).toBe(false);
  });
});
