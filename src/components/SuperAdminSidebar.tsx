// ============================================================
// NessaStay PMS — Super Admin Sidebar
// ============================================================

import {
  LayoutDashboard, Building2, CreditCard, LifeBuoy,
  UserCog, Sun, Moon, LogOut, ShieldAlert,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarFooter, SidebarHeader, useSidebar,
} from "@/components/ui/sidebar";
import { UserProfileCorner } from "@/components/smart-workspace/UserProfileCorner";

const saItems = [
  { title: "Dashboard SaaS", url: "/superadmin/dashboard", icon: LayoutDashboard },
  { title: "Empresas", url: "/superadmin/tenants", icon: Building2 },
  { title: "Suscripciones", url: "/superadmin/subscriptions", icon: CreditCard },
  { title: "Tickets Globales", url: "/superadmin/tickets", icon: LifeBuoy },
  { title: "Impersonar", url: "/superadmin/impersonate", icon: UserCog },
  { title: "Auditoría", url: "/superadmin/audit", icon: ShieldAlert },
];

export function SuperAdminSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();

  const isActive = (path: string) => location.pathname === path;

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
              <p className="text-[10px] text-purple-500 mt-0.5 tracking-wide font-medium">
                SUPER ADMIN
              </p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 mt-2">
        <SidebarGroup>
          {!collapsed && (
            <SidebarGroupLabel className="text-muted-foreground/60 text-[10px] uppercase tracking-[0.12em] font-medium px-3 mb-1">
              Plataforma
            </SidebarGroupLabel>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              {saItems.map((item) => {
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
                          className={`h-[18px] w-[18px] shrink-0 ${active ? "text-purple-500" : ""}`}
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
