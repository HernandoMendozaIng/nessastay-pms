import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import Cashier from "../Cashier";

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

// Mock Auth Context
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    session: {
      user: {
        id: "u1",
        firstName: "Test",
        lastName: "Admin",
        role: "receptionist",
      },
      tenant: {
        name: "Test Tenant"
      },
      property: {
        name: "Test Property"
      }
    }
  })
}));

// Mock SmartWorkspace Context
vi.mock("@/contexts/SmartWorkspaceContext", () => ({
  useSmartWorkspace: () => ({
    state: {
      avatar: {},
      theme: { primaryColor: "#000000" }
    }
  })
}));

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

import { MemoryRouter } from "react-router-dom";

describe("Cashier Component", () => {
  it("renders the cashier layout correctly", () => {
    render(
      <MemoryRouter>
        <Cashier />
      </MemoryRouter>
    );
    expect(screen.getByText("Caja Operativa")).toBeInTheDocument();
    expect(screen.getByText("Caja Cerrada")).toBeInTheDocument();
  });

  it("can open the register with a base amount", async () => {
    render(
      <MemoryRouter>
        <Cashier />
      </MemoryRouter>
    );
    
    // Open Dialog
    const openButton = screen.getByText("Abrir Caja");
    fireEvent.click(openButton);

    // Verify dialog opens
    expect(screen.getByText("Apertura")).toBeInTheDocument();
    
    // Type amount (the input doesn't have a placeholder, but it has type="number")
    const input = document.querySelector('input[type="number"]') as HTMLInputElement;
    fireEvent.change(input, { target: { value: "100000" } });
    
    // Confirm (The button in the dialog has text "Abrir Caja")
    const confirmButtons = screen.getAllByText("Abrir Caja");
    // The second one should be inside the dialog
    const confirmButton = confirmButtons[confirmButtons.length - 1];
    
    await act(async () => {
      fireEvent.click(confirmButton);
    });

    // Check if status changed
    expect(screen.getByText("Posición Actual")).toBeInTheDocument();
    // Base amount should be in DOM
    expect(screen.getAllByText("100.000").length).toBeGreaterThan(0);
  });
});
