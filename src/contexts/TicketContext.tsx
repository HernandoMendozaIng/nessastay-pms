// ============================================================
// NessaStay PMS — Ticket Context (CRUD + WhatsApp Webhook)
// ============================================================

import { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { Ticket, TicketPriority, TicketStatus } from "@/lib/types/auth";
import { MOCK_TICKETS } from "@/lib/mock-data/tickets";
import { sendCriticalTicketAlert } from "@/lib/services/whatsapp-webhook";
import { getTenantById, getPropertyById } from "@/lib/mock-data/tenants";
import { useAuth } from "@/contexts/AuthContext";

interface TicketContextType {
  tickets: Ticket[];
  createTicket: (data: {
    title: string;
    description: string;
    priority: TicketPriority;
  }) => Ticket;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;
  getTicketsByTenant: (tenantId: string) => Ticket[];
  getTicketsByProperty: (propertyId: string) => Ticket[];
  getAllTickets: () => Ticket[];
}

const TicketContext = createContext<TicketContextType | null>(null);

export function TicketProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>([...MOCK_TICKETS]);
  const { session } = useAuth();

  const createTicket = useCallback(
    (data: { title: string; description: string; priority: TicketPriority }): Ticket => {
      const newTicket: Ticket = {
        id: `tk${Date.now()}`,
        tenantId: session?.tenant.id || "",
        propertyId: session?.property.id || "",
        createdBy: session?.user.id || "",
        title: data.title,
        description: data.description,
        priority: data.priority,
        status: "open",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setTickets((prev) => [newTicket, ...prev]);

      // WhatsApp webhook for critical tickets
      if (data.priority === "critical") {
        const tenantName = getTenantById(newTicket.tenantId)?.name || "Desconocido";
        const propertyName = getPropertyById(newTicket.propertyId)?.name || "Desconocido";
        sendCriticalTicketAlert(newTicket, tenantName, propertyName);
      }

      return newTicket;
    },
    [session]
  );

  const updateTicketStatus = useCallback(
    (ticketId: string, status: TicketStatus) => {
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status, updatedAt: new Date() } : t
        )
      );
    },
    []
  );

  const getTicketsByTenant = useCallback(
    (tenantId: string): Ticket[] => tickets.filter((t) => t.tenantId === tenantId),
    [tickets]
  );

  const getTicketsByProperty = useCallback(
    (propertyId: string): Ticket[] => tickets.filter((t) => t.propertyId === propertyId),
    [tickets]
  );

  const getAllTickets = useCallback((): Ticket[] => tickets, [tickets]);

  return (
    <TicketContext.Provider
      value={{
        tickets,
        createTicket,
        updateTicketStatus,
        getTicketsByTenant,
        getTicketsByProperty,
        getAllTickets,
      }}
    >
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets(): TicketContextType {
  const context = useContext(TicketContext);
  if (!context) {
    throw new Error("useTickets must be used within a TicketProvider");
  }
  return context;
}
