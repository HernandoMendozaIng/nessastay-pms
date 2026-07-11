// ============================================================
// NessaStay PMS — App Router (v3: sin react-query, rutas admin corregidas)
// ============================================================

import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { TicketProvider } from "@/contexts/TicketContext";
import { HotelProvider } from "@/contexts/HotelContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Reservations from "./pages/Reservations";
import CheckIn from "./pages/CheckIn";
import Cashier from "./pages/Cashier";
import Housekeeping from "./pages/Housekeeping";
import RestaurantPOS from "./pages/RestaurantPOS";
import Logbook from "./pages/Logbook";
import Tickets from "./pages/Tickets";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";

// Super Admin Pages
import SADashboard from "./pages/superadmin/SADashboard";
import SATenants from "./pages/superadmin/SATenants";
import SASubscriptions from "./pages/superadmin/SASubscriptions";
import SATickets from "./pages/superadmin/SATickets";
import SAImpersonate from "./pages/superadmin/SAImpersonate";
import SAAudit from "./pages/superadmin/SAAudit";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProperties from "./pages/admin/AdminProperties";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminDocuments from "./pages/admin/AdminDocuments";
import AdminRooms from "./pages/admin/AdminRooms";
import AdminRates from "./pages/admin/AdminRates";

// Auth Pages
import ChangePassword from "./pages/ChangePassword";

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
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <HotelProvider>
            <TicketProvider>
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
                <Route path="/admin/properties" element={<ProtectedRoute module="admin_properties"><AdminProperties /></ProtectedRoute>} />
                <Route path="/admin/users" element={<ProtectedRoute module="admin_users"><AdminUsers /></ProtectedRoute>} />
                <Route path="/admin/documents" element={<ProtectedRoute module="admin_documents"><AdminDocuments /></ProtectedRoute>} />
                <Route path="/admin/rooms" element={<ProtectedRoute module="admin_rooms"><AdminRooms /></ProtectedRoute>} />
                <Route path="/admin/rates" element={<ProtectedRoute module="admin_rates"><AdminRates /></ProtectedRoute>} />

                {/* Operational Routes */}
                <Route path="/app/dashboard" element={<ProtectedRoute module="dashboard"><Dashboard /></ProtectedRoute>} />
                <Route path="/app/reservations" element={<ProtectedRoute module="reservations"><Reservations /></ProtectedRoute>} />
                <Route path="/app/checkin" element={<ProtectedRoute module="checkin"><CheckIn /></ProtectedRoute>} />
                <Route path="/app/cashier" element={<ProtectedRoute module="cashier"><Cashier /></ProtectedRoute>} />
                <Route path="/app/housekeeping" element={<ProtectedRoute module="housekeeping"><Housekeeping /></ProtectedRoute>} />
                <Route path="/app/restaurant" element={<ProtectedRoute module="restaurant"><RestaurantPOS /></ProtectedRoute>} />
                <Route path="/app/logbook" element={<ProtectedRoute module="logbook"><Logbook /></ProtectedRoute>} />
                <Route path="/app/tickets" element={<ProtectedRoute module="tickets"><Tickets /></ProtectedRoute>} />
                <Route path="/app/settings" element={<ProtectedRoute module="settings"><SettingsPage /></ProtectedRoute>} />

                {/* Legacy redirects */}
                <Route path="/dashboard" element={<Navigate to="/app/dashboard" replace />} />
                <Route path="/reservations" element={<Navigate to="/app/reservations" replace />} />
                <Route path="/checkin" element={<Navigate to="/app/checkin" replace />} />
                <Route path="/cashier" element={<Navigate to="/app/cashier" replace />} />
                <Route path="/housekeeping" element={<Navigate to="/app/housekeeping" replace />} />
                <Route path="/kitchen" element={<Navigate to="/app/restaurant" replace />} />
                <Route path="/logbook" element={<Navigate to="/app/logbook" replace />} />
                <Route path="/tickets" element={<Navigate to="/app/tickets" replace />} />
                <Route path="/settings" element={<Navigate to="/app/settings" replace />} />

                {/* Catch-all */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </TicketProvider>
          </HotelProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </ThemeProvider>
);

export default App;
