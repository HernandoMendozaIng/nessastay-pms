import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import Logbook from "../Logbook";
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
      user: { id: "u1", firstName: "Test", lastName: "Admin", role: "tenant_admin" },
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

describe("Logbook Component", () => {
  it("renders the logbook layout", () => {
    render(
      <MemoryRouter>
        <Logbook />
      </MemoryRouter>
    );
    expect(screen.getByText("Bitácora Transversal")).toBeInTheDocument();
    // System logs should be visible
    expect(screen.getByText("Comprobación de filtros y aislamiento número 0")).toBeInTheDocument();
  });
});
