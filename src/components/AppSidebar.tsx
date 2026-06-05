import {
  CalendarDays, LogIn, Wallet, Sparkles, UtensilsCrossed,
  BookOpen, LifeBuoy, Settings, Sun, Moon, LayoutDashboard,
  LogOut, Building2, Users, FileText, BedDouble, Tag,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/contexts/AuthContext";
import { usePermissions } from "@/hooks/usePermissions";
import { ROLE_LABELS, AppModule } from "@/lib/types/auth";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarFooter, SidebarHeader, useSidebar,
} from "@/components/ui/sidebar";

interface NavItem {
  title: string;
  url: string;
  icon: React.ElementType;
  module: AppModule;
}

// Admin-level items
const adminItems: NavItem[] = [
  { title: "Panel Admin", url: "/admin/dashboard", icon: LayoutDashboard, module: "admin_dashboard" }
];

// Operational items
const mainItems: NavItem[] = [
  { title: "Dashboard", url: "/app/dashboard", icon: LayoutDashboard, module: "dashboard" },
  { title: "Reservas", url: "/app/reservations", icon: CalendarDays, module: "reservations" },
  { title: "Check-in / Out", url: "/app/checkin", icon: LogIn, module: "checkin" },
  { title: "Caja", url: "/app/cashier", icon: Wallet, module: "cashier" },
];

const opsItems: NavItem[] = [
  { title: "Housekeeping", url: "/app/housekeeping", icon: Sparkles, module: "housekeeping" },
  { title: "Restaurante", url: "/app/restaurant", icon: UtensilsCrossed, module: "restaurant" },
];

const systemItems: NavItem[] = [
  { title: "Bitácora", url: "/app/logbook", icon: BookOpen, module: "logbook" },
  { title: "Soporte", url: "/app/tickets", icon: LifeBuoy, module: "tickets" },
  { title: "Configuración", url: "/app/settings", icon: Settings, module: "settings" },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { session, logout } = useAuth();
  const { can } = usePermissions();

  const isActive = (path: string) => location.pathname === path;

  // Filter items by permission
  const filterByPermission = (items: NavItem[]) =>
    items.filter((item) => can(item.module, "read"));

  const visibleAdminItems = filterByPermission(adminItems);
  const visibleMainItems = filterByPermission(mainItems);
  const visibleOpsItems = filterByPermission(opsItems);
  const visibleSystemItems = filterByPermission(systemItems);

  const renderGroup = (label: string, items: NavItem[]) => {
    if (items.length === 0) return null;
    return (
      <SidebarGroup>
        {!collapsed && (
          <SidebarGroupLabel className="text-muted-foreground/60 text-[10px] uppercase tracking-[0.12em] font-medium px-3 mb-1">
            {label}
          </SidebarGroupLabel>
        )}
        <SidebarGroupContent>
          <SidebarMenu>
            {items.map((item) => {
              const active = isActive(item.url);
              return (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={active}>
                    <NavLink
                      to={item.url}
                      end
                      className={`rounded-xl transition-all duration-200 ${
                        active
                          ? "liquid-glass-subtle text-accent-foreground font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
                      }`}
                      activeClassName=""
                    >
                      <item.icon
                        className={`h-[18px] w-[18px] shrink-0 ${active ? "text-primary" : ""}`}
                      />
                      {!collapsed && (
                        <span className="ml-2.5 text-[13px]">{item.title}</span>
                      )}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    );
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-border/40">
      <SidebarHeader className="p-4 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 shrink-0 flex items-center justify-center">
            <img src="/logo.svg" alt="NessaStay Logo" className="h-full w-full object-contain drop-shadow-md" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-[15px] font-semibold text-foreground leading-none tracking-tight">
                NessaStay
              </h1>
              <p className="text-[10px] text-muted-foreground mt-0.5 tracking-wide">
                {session?.property.name || "PMS"}
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 mt-2">
        {visibleAdminItems.length > 0 && renderGroup("Administración", visibleAdminItems)}
        {renderGroup("Principal", visibleMainItems)}
        {renderGroup("Operaciones", visibleOpsItems)}
        {renderGroup("Sistema", visibleSystemItems)}
      </SidebarContent>

      <SidebarFooter className="p-3 space-y-1">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-all duration-200 w-full"
        >
          {theme === "dark" ? (
            <Sun className="h-[18px] w-[18px]" />
          ) : (
            <Moon className="h-[18px] w-[18px]" />
          )}
          {!collapsed && (
            <span>{theme === "dark" ? "Modo Claro" : "Modo Oscuro"}</span>
          )}
        </button>
        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] text-destructive hover:bg-destructive/10 transition-all duration-200 w-full"
        >
          <LogOut className="h-[18px] w-[18px]" />
          {!collapsed && <span>Cerrar Sesión</span>}
        </button>
        {!collapsed && session && (
          <div className="px-3 py-1.5 text-[11px] text-muted-foreground border-t border-border/30 mt-1 pt-2">
            <div className="font-medium text-foreground text-[12px]">
              {session.user.firstName} {session.user.lastName}
            </div>
            <div className="text-[10px] mt-0.5">
              {ROLE_LABELS[session.user.role]}
            </div>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
