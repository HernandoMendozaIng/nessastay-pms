import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Menu, ShieldAlert, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { session, stopImpersonation } = useAuth();
  const navigate = useNavigate();

  return (
    <SidebarProvider>
      <div className="h-screen overflow-hidden flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0 h-full">
          {/* Impersonation Banner */}
          {session?.isImpersonating && session?.originalUser && (
            <div className="h-9 flex items-center justify-center gap-3 bg-amber-500/15 border-b border-amber-500/30 text-amber-700 dark:text-amber-400 px-4 shrink-0 z-20">
              <ShieldAlert className="h-3.5 w-3.5" />
              <span className="text-[12px] font-medium">
                Impersonando a {session.user.firstName} {session.user.lastName} ({session.user.email})
              </span>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-[11px] text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 gap-1"
                onClick={() => {
                  stopImpersonation();
                  navigate("/superadmin/impersonate");
                }}
              >
                <X className="h-3 w-3" /> Salir
              </Button>
            </div>
          )}

          <header className="h-12 flex items-center px-5 shrink-0 z-10 liquid-glass-subtle rounded-none border-b border-border/30">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors">
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            {session && (
              <div className="ml-4 flex items-center gap-2 text-[12px] text-muted-foreground">
                <span className="font-medium text-foreground">{session.tenant.name}</span>
                <span>·</span>
                <span>{session.property.name}</span>
              </div>
            )}
          </header>
          <main className="flex-1 flex flex-col overflow-y-auto overflow-x-hidden p-5 lg:p-6 animate-fade-up">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
