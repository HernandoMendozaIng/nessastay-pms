import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import Housekeeping from "../Housekeeping";
import { MemoryRouter } from "react-router-dom";

// Mock matchMedia
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock Auth Context
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    session: {
      user: { id: "u1", firstName: "Test", lastName: "Admin", role: "receptionist" },
      tenant: { name: "Test Tenant" },
      property: { id: "p1", name: "Test Property" }
    }
  })
}));

// Mock SmartWorkspace Context
vi.mock("@/contexts/SmartWorkspaceContext", () => ({
  useSmartWorkspace: () => ({
    state: { avatar: {}, theme: { primaryColor: "#000000" } }
  })
}));

// Mock Tenants Service
vi.mock("@/services/tenants.service", () => ({
  getRoomsByProperty: () => [
    { id: "r1", number: "101", type: "Standard", floor: 1 },
    { id: "r2", number: "102", type: "Standard", floor: 1 },
    { id: "r3", number: "103", type: "Standard", floor: 1 },
  ]
}));

describe("Housekeeping Component", () => {
  it("renders the initial portico", () => {
    render(
      <MemoryRouter>
        <Housekeeping />
      </MemoryRouter>
    );
    expect(screen.getByText("Pórtico Operacional")).toBeInTheDocument();
    expect(screen.getByText("Ama de Llaves")).toBeInTheDocument();
    expect(screen.getByText("Personal Técnico")).toBeInTheDocument();
  });

  it("can enter housekeeping mode and view KPIs", async () => {
    render(
      <MemoryRouter>
        <Housekeeping />
      </MemoryRouter>
    );
    
    // Click on "Ama de Llaves"
    const housekeepingBtn = screen.getByText("Ama de Llaves");
    fireEvent.click(housekeepingBtn);

    // Verify view changes
    expect(screen.getByText("Flujo: Ama de Llaves")).toBeInTheDocument();
    expect(screen.getByText("Limpias / Listas")).toBeInTheDocument();
    
    // Test room rendering (101, 102, 103 should be somewhere in the DOM)
    expect(screen.getByText("101")).toBeInTheDocument();
  });

  it("can enter maintenance mode and view KPIs", async () => {
    render(
      <MemoryRouter>
        <Housekeeping />
      </MemoryRouter>
    );
    
    // Click on "Personal Técnico"
    const maintenanceBtn = screen.getByText("Personal Técnico");
    fireEvent.click(maintenanceBtn);

    // Verify view changes
    expect(screen.getByText("Flujo: Técnicos e Ingeniería")).toBeInTheDocument();
    expect(screen.getByText("Habitaciones Operativas")).toBeInTheDocument();
    
    // Test room rendering
    expect(screen.getByText("102")).toBeInTheDocument();
  });
});
