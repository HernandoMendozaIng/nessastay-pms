// ============================================================
// NessaStay PMS — Ticket Context v2 (usa tickets.service.ts)
// ============================================================

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { Ticket, TicketPriority, TicketStatus } from "@/lib/types/auth";
import { getAllTickets, createTicket as createTicketInService, updateTicketStatus as updateTicketStatusInService } from "@/services/tickets.service";
import { getTenantById, getPropertyById } from "@/services/tenants.service";
import { sendCriticalTicketAlert } from "@/lib/services/whatsapp-webhook";
import { useAuth } from "@/contexts/AuthContext";

interface TicketContextType {
  tickets: Ticket[];
  isLoading: boolean;
  createTicket: (data: {
    title: string;
    description: string;
    priority: TicketPriority;
  }) => Promise<Ticket>;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => Promise<void>;
  getTicketsByTenant: (tenantId: string) => Ticket[];
  getTicketsByProperty: (propertyId: string) => Ticket[];
  getAllTickets: () => Ticket[];
}

const TicketContext = createContext<TicketContextType | null>(null);

export function TicketProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { session } = useAuth();

  // Cargar tickets al montar
  useEffect(() => {
    getAllTickets()
      .then(setTickets)
      .finally(() => setIsLoading(false));
  }, []);

  const createTicket = useCallback(
    async (data: { title: string; description: string; priority: TicketPriority }): Promise<Ticket> => {
      const newTicket = await createTicketInService({
        ...data,
        tenantId: session?.tenant.id ?? "",
        propertyId: session?.property.id ?? "",
        createdBy: session?.user.id ?? "",
      });

      setTickets((prev) => [newTicket, ...prev]);

      // WhatsApp webhook para tickets críticos
      if (data.priority === "critical") {
        const tenantName = getTenantById(newTicket.tenantId)?.name ?? "Desconocido";
        const propertyName = getPropertyById(newTicket.propertyId)?.name ?? "Desconocido";
        sendCriticalTicketAlert(newTicket, tenantName, propertyName);
      }

      return newTicket;
    },
    [session]
  );

  const updateTicketStatus = useCallback(
    async (ticketId: string, status: TicketStatus): Promise<void> => {
      await updateTicketStatusInService(ticketId, status);
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status, updatedAt: new Date() } : t
        )
      );
    },
    []
  );

  const getTicketsByTenantLocal = useCallback(
    (tenantId: string): Ticket[] => tickets.filter((t) => t.tenantId === tenantId),
    [tickets]
  );

  const getTicketsByPropertyLocal = useCallback(
    (propertyId: string): Ticket[] => tickets.filter((t) => t.propertyId === propertyId),
    [tickets]
  );

  const getAllTicketsLocal = useCallback((): Ticket[] => tickets, [tickets]);

  return (
    <TicketContext.Provider
      value={{
        tickets,
        isLoading,
        createTicket,
        updateTicketStatus,
        getTicketsByTenant: getTicketsByTenantLocal,
        getTicketsByProperty: getTicketsByPropertyLocal,
        getAllTickets: getAllTicketsLocal,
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
