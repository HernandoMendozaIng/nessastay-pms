import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ReportCenter from "../ReportCenter";
import * as AuthContext from "@/contexts/AuthContext";
import { AuthSession } from "@/lib/types/auth";
import { BrowserRouter } from "react-router-dom";
import type { ReactNode } from "react";

vi.mock("@/components/DashboardLayout", () => ({
  DashboardLayout: ({ children }: { children: ReactNode }) => <div data-testid="dashboard-layout">{children}</div>
}));

// Note: ReportCenter uses REPORT_CATALOG. We want to mock some behavior or just rely on the real catalog.
// Real catalog has "fin_estado_resultados" with access: "management_only".

describe("ReportCenter Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = () => {
    return render(
      <BrowserRouter>
        <ReportCenter />
      </BrowserRouter>
    );
  };

  it("shows management_only reports to admins", () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      session: {
        user: { id: "u1", role: "tenant_admin", firstName: "Admin", lastName: "Test", email: "" },
        tenant: { id: "t1", name: "Tenant 1" },
        property: { id: "p1", name: "Property 1" }
      } as unknown as AuthSession,
      login: vi.fn(),
      logout: vi.fn(),
      impersonateAs: vi.fn(),
      stopImpersonation: vi.fn(),
      changePassword: vi.fn(),
      resetUserPassword: vi.fn(),
      isLoading: false,
    });

    renderComponent();
    // Admin should see financial reports and management reports
    const elements = screen.getAllByText("Rentabilidad");
    expect(elements.length).toBeGreaterThan(0);
  });

  it("hides management_only reports from receptionists", () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      session: {
        user: { id: "u2", role: "receptionist", firstName: "Recep", lastName: "Test", email: "", allowedReports: [] },
        tenant: { id: "t1", name: "Tenant 1" },
        property: { id: "p1", name: "Property 1" }
      } as unknown as AuthSession,
      login: vi.fn(),
      logout: vi.fn(),
      impersonateAs: vi.fn(),
      stopImpersonation: vi.fn(),
      changePassword: vi.fn(),
      resetUserPassword: vi.fn(),
      isLoading: false,
    });

    renderComponent();
    // Receptionist shouldn't see "Rentabilidad" since it's management_only
    const financialReports = screen.queryAllByText("Rentabilidad");
    expect(financialReports.length).toBe(0);
    
    // But they should see operational reports if they have them.
    // For now we just check the restriction works.
  });
});
