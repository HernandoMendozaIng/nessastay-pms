import { lazy, Suspense } from "react";
// ============================================================
// NessaStay PMS — App Router (v3: sin react-query, rutas admin corregidas)
// ============================================================

import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { SmartWorkspaceProvider } from "@/contexts/SmartWorkspaceContext";
import { TicketProvider } from "@/contexts/TicketContext";
import { HotelProvider } from "@/contexts/HotelContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AchievementPopup } from "@/components/smart-workspace/hotel-life/AchievementPopup";
import { DashboardLayout } from "@/components/DashboardLayout";

// Pages
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Reservations = lazy(() => import("./pages/Reservations"));
const CheckIn = lazy(() => import("./pages/CheckIn"));
const Cashier = lazy(() => import("./pages/Cashier"));
const Housekeeping = lazy(() => import("./pages/Housekeeping"));
const RestaurantPOS = lazy(() => import("./pages/RestaurantPOS"));
const Logbook = lazy(() => import("./pages/Logbook"));
const Tickets = lazy(() => import("./pages/Tickets"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

// Super Admin Pages
const SADashboard = lazy(() => import("./pages/superadmin/SADashboard"));
const SATenants = lazy(() => import("./pages/superadmin/SATenants"));
const SASubscriptions = lazy(() => import("./pages/superadmin/SASubscriptions"));
const SATickets = lazy(() => import("./pages/superadmin/SATickets"));
const SAImpersonate = lazy(() => import("./pages/superadmin/SAImpersonate"));
const SAAudit = lazy(() => import("./pages/superadmin/SAAudit"));

// Admin Pages
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProperties = lazy(() => import("./pages/admin/AdminProperties"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminDocuments = lazy(() => import("./pages/admin/AdminDocuments"));
const AdminRooms = lazy(() => import("./pages/admin/AdminRooms"));
const AdminRates = lazy(() => import("./pages/admin/AdminRates"));

// Auth Pages
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const ReportsDashboard = lazy(() => import('./pages/reports/ReportCenter'));
const KitchenDisplay = lazy(() => import("./pages/KitchenDisplay"));

// ─── Redirección por rol ──────────────────────────────────────────────────────

const RootRedirect = () => {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  switch (session.user.role) {
    case "super_admin": return <Navigate to="/superadmin/dashboard" replace />;
    case "tenant_admin":
    case "sub_admin": return <Navigate to="/admin/dashboard" replace />;
    case "receptionist": return <Navigate to="/app/dashboard" replace />;
    case "housekeeper": return <Navigate to="/app/housekeeping" replace />;
    case "waiter":
    case "chef": return <Navigate to="/app/restaurant" replace />;
    default: return <Navigate to="/app/dashboard" replace />;
  }
};

// ─── App ─────────────────────────────────────────────────────────────────────
// NOTA: @tanstack/react-query fue removido (BUG-004).
// No se usaba en ningún lugar del código — agrega ~50KB al bundle sin aportar nada.
// Reinstalar cuando se conecte el backend: npm install @tanstack/react-query

const App = () => (
  <ThemeProvider>
    <SmartWorkspaceProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AchievementPopup />
        <BrowserRouter>
          <AuthProvider>
            <HotelProvider>
              <TicketProvider>
                <Suspense fallback={<div className="h-screen w-screen flex items-center justify-center bg-background"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>}>
                <Routes>
                  {/* Public */}
                  <Route path="/" element={<RootRedirect />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/change-password" element={<ProtectedRoute module="change_password"><ChangePassword /></ProtectedRoute>} />

                  {/* Super Admin Routes */}
                  <Route path="/superadmin/dashboard" element={<ProtectedRoute module="sa_dashboard"><SADashboard /></ProtectedRoute>} />
                  <Route path="/superadmin/tenants" element={<ProtectedRoute module="sa_tenants"><SATenants /></ProtectedRoute>} />
                  <Route path="/superadmin/subscriptions" element={<ProtectedRoute module="sa_subscriptions"><SASubscriptions /></ProtectedRoute>} />
                  <Route path="/superadmin/tickets" element={<ProtectedRoute module="sa_tickets"><SATickets /></ProtectedRoute>} />
                  <Route path="/superadmin/impersonate" element={<ProtectedRoute module="sa_impersonate"><SAImpersonate /></ProtectedRoute>} />
                  <Route path="/superadmin/audit" element={<ProtectedRoute module="sa_audit"><SAAudit /></ProtectedRoute>} />

                  {/* Admin Routes — FIX BUG-006: apuntan a sus páginas reales, no a Settings */}
                  <Route path="/admin/dashboard" element={<ProtectedRoute module="admin_dashboard"><AdminDashboard /></ProtectedRoute>} />
                  {/* AUD-016: AdminProperties/Rooms/Rates/Users/Documents NO se envuelven en
                      DashboardLayout dentro de sí mismos — también se usan como pestañas
                      embebidas en SettingsPage.tsx, que ya tiene su propio DashboardLayout.
                      El layout se aplica aquí, solo para las rutas directas. */}
                  <Route path="/admin/properties" element={<ProtectedRoute module="admin_properties"><DashboardLayout><AdminProperties /></DashboardLayout></ProtectedRoute>} />
                  <Route path="/admin/users" element={<ProtectedRoute module="admin_users"><DashboardLayout><AdminUsers /></DashboardLayout></ProtectedRoute>} />
                  <Route path="/admin/documents" element={<ProtectedRoute module="admin_documents"><DashboardLayout><AdminDocuments /></DashboardLayout></ProtectedRoute>} />
                  <Route path="/admin/rooms" element={<ProtectedRoute module="admin_rooms"><DashboardLayout><AdminRooms /></DashboardLayout></ProtectedRoute>} />
                  <Route path="/admin/rates" element={<ProtectedRoute module="admin_rates"><DashboardLayout><AdminRates /></DashboardLayout></ProtectedRoute>} />

                  {/* Operational Routes */}
                  <Route path="/app/dashboard" element={<ProtectedRoute module="dashboard"><Dashboard /></ProtectedRoute>} />
                  <Route path="/app/reservations" element={<ProtectedRoute module="reservations"><Reservations /></ProtectedRoute>} />
                  <Route path="/app/checkin" element={<ProtectedRoute module="checkin"><CheckIn /></ProtectedRoute>} />
                  <Route path="/app/cashier" element={<ProtectedRoute module="cashier"><Cashier /></ProtectedRoute>} />
                  <Route path="/app/housekeeping" element={<ProtectedRoute module="housekeeping"><Housekeeping /></ProtectedRoute>} />
                  <Route path="/app/restaurant" element={<ProtectedRoute module="restaurant"><RestaurantPOS /></ProtectedRoute>} />
                  <Route path="/app/kitchen" element={<ProtectedRoute module="restaurant"><KitchenDisplay /></ProtectedRoute>} />
                  <Route path="/app/logbook" element={<ProtectedRoute module="logbook"><Logbook /></ProtectedRoute>} />
                  <Route path="/app/tickets" element={<ProtectedRoute module="tickets"><Tickets /></ProtectedRoute>} />
                  <Route path="/app/reports" element={<ProtectedRoute module="reports"><ReportsDashboard /></ProtectedRoute>} />
                  <Route path="/app/settings" element={<ProtectedRoute module="settings"><SettingsPage /></ProtectedRoute>} />

                  {/* Legacy redirects */}
                  <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
                  <Route path="/reservations" element={<Navigate to="/app/reservations" replace />} />
                  <Route path="/checkin" element={<Navigate to="/app/checkin" replace />} />
                  <Route path="/cashier" element={<Navigate to="/app/cashier" replace />} />
                  <Route path="/housekeeping" element={<Navigate to="/app/housekeeping" replace />} />
                  <Route path="/kitchen" element={<Navigate to="/app/kitchen" replace />} />
                  <Route path="/logbook" element={<Navigate to="/app/logbook" replace />} />
                  <Route path="/tickets" element={<Navigate to="/app/tickets" replace />} />
                  <Route path="/reports" element={<Navigate to="/app/reports" replace />} />
                  <Route path="/settings" element={<Navigate to="/app/settings" replace />} />

                  {/* Catch-all */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
                </Suspense>
              </TicketProvider>
            </HotelProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </SmartWorkspaceProvider>
  </ThemeProvider>
);

export default App;
