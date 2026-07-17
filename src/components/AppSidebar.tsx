import {
  CalendarDays, LogIn, Wallet, Sparkles, UtensilsCrossed,
  BookOpen, LifeBuoy, Settings, Sun, Moon, LayoutDashboard,
  LogOut, Building2, Users, FileText, BedDouble, Tag, ChefHat,
  ShieldAlert, Layers, AppWindow, Database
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
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { UserProfileCorner } from "./smart-workspace/UserProfileCorner";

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
  { title: "Restaurante (POS)", url: "/app/restaurant", icon: UtensilsCrossed, module: "restaurant" },
  { title: "Cocina (KDS)", url: "/app/kitchen", icon: ChefHat, module: "restaurant" },
];

const systemItems: NavItem[] = [
  { title: "Bitácora", url: "/app/logbook", icon: BookOpen, module: "logbook" },
  { title: "Soporte", url: "/app/tickets", icon: LifeBuoy, module: "tickets" },
  { title: "Informes", url: "/app/reports", icon: FileText, module: "reports" },
  { title: "Configuración", url: "/app/settings", icon: Settings, module: "settings" },
];

export function AppSidebar() {
  const { state, setOpen } = useSidebar();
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

  const renderGroup = (label: string, items: NavItem[], GroupIcon: React.ElementType) => {
    if (items.length === 0) return null;

    if (collapsed) {
      return (
        <HoverCard openDelay={0} closeDelay={150}>
          <HoverCardTrigger asChild>
            <div 
              className="flex justify-center p-2 mb-2 w-full cursor-pointer rounded-xl hover:bg-accent/60 text-muted-foreground hover:text-foreground transition-colors group"
              onClick={() => setOpen(true)}
            >
               <GroupIcon className="h-[22px] w-[22px] text-muted-foreground group-hover:text-primary transition-colors" />
            </div>
          </HoverCardTrigger>
          <HoverCardContent side="right" align="start" sideOffset={16} className="w-48 p-2 z-[100] shadow-xl">
             <div className="text-[10px] font-bold uppercase tracking-[0.12em] mb-2 px-2 text-muted-foreground">{label}</div>
             <div className="flex flex-col space-y-1">
               {items.map(item => {
                  const active = isActive(item.url);
                  return (
                    <NavLink
                      to={item.url}
                      key={item.url}
                      end
                      className={`flex items-center rounded-lg px-2.5 py-2 text-[13px] transition-all duration-200 ${
                        active
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/60"
                      }`}
                    >
                       <item.icon className={`mr-2.5 h-[16px] w-[16px] ${active ? "text-primary" : ""}`} /> 
                       {item.title}
                    </NavLink>
                  );
               })}
             </div>
          </HoverCardContent>
        </HoverCard>
      );
    }

    return (
      <SidebarGroup>
        <SidebarGroupLabel className="text-muted-foreground/60 text-[10px] uppercase tracking-[0.12em] font-medium px-3 mb-1">
          {label}
        </SidebarGroupLabel>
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
                      <span className="ml-2.5 text-[13px]">{item.title}</span>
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
        {visibleAdminItems.length > 0 && renderGroup("Administración", visibleAdminItems, ShieldAlert)}
        {renderGroup("Principal", visibleMainItems, AppWindow)}
        {renderGroup("Operaciones", visibleOpsItems, Layers)}
        {renderGroup("Sistema", visibleSystemItems, Database)}
      </SidebarContent>

      <SidebarFooter className="p-0">
        <div className="px-3 pb-3 pt-2 space-y-1">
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
        </div>
        <UserProfileCorner collapsed={collapsed} />
      </SidebarFooter>
    </Sidebar>
  );
}
