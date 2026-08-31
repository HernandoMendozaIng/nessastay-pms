import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ReportViewer } from "../components/ReportViewer";
import * as AuthContext from "@/contexts/AuthContext";
import { AuthSession } from "@/lib/types/auth";

vi.mock("@/services/reports.service", () => ({
  fetchReportData: vi.fn().mockResolvedValue({
    kpis: [{ label: "Test KPI", value: "123", trend: "neutral" }],
    chartData: [],
    tableRows: [],
    executiveSummary: "Summary"
  })
}));

const mockReport = {
  id: "test_report",
  name: "Test Report",
  category: "dashboard" as const,
  chartType: "bar" as const,
  description: "Test",
  kpiLabels: [],
  tableHeaders: [],
  access: "management_only" as const,
  help: {
    purpose: "Test",
    whenToUse: "Test",
    useCases: [],
    recommendedFrequency: "Test",
    alertPoints: [],
    roles: [],
  },
};

describe("ReportViewer Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("blocks access for unauthorized roles (RBAC)", () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      session: {
        user: { id: "u1", role: "receptionist", firstName: "Test", lastName: "User", email: "", allowedReports: [] },
        tenant: { id: "t1", name: "Tenant 1" }
      } as unknown as AuthSession,
      login: vi.fn(),
      logout: vi.fn(),
      impersonateAs: vi.fn(),
      stopImpersonation: vi.fn(),
      changePassword: vi.fn(),
      resetUserPassword: vi.fn(),
      isLoading: false,
    });

    render(<ReportViewer report={mockReport} onBack={vi.fn()} />);

    expect(screen.getByText(/Acceso Restringido/i)).toBeInTheDocument();
    expect(screen.getByText(/No tienes los permisos necesarios/i)).toBeInTheDocument();
  });

  it("shows loading state and then renders data for authorized roles", async () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      session: {
        user: { id: "u2", role: "tenant_admin", firstName: "Admin", lastName: "Test", email: "" },
        tenant: { id: "t1", name: "Tenant 1" }
      } as unknown as AuthSession,
      login: vi.fn(),
      logout: vi.fn(),
      impersonateAs: vi.fn(),
      stopImpersonation: vi.fn(),
      changePassword: vi.fn(),
      resetUserPassword: vi.fn(),
      isLoading: false,
    });

    render(<ReportViewer report={mockReport} onBack={vi.fn()} />);

    // Should show loading initially
    expect(screen.getByText(/Generando informe y calculando métricas/i)).toBeInTheDocument();

    // After async resolve, should show data (preview tab)
    await waitFor(() => {
      expect(screen.getByText(/Test KPI/i)).toBeInTheDocument();
      expect(screen.getByText(/123/i)).toBeInTheDocument();
    });
  });
});
