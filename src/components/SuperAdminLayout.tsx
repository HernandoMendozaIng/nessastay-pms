// ============================================================
// NessaStay PMS — Super Admin Layout
// ============================================================

import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { SuperAdminSidebar } from "@/components/SuperAdminSidebar";
import { Menu } from "lucide-react";

export function SuperAdminLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <div className="h-screen overflow-hidden flex w-full bg-background">
        <SuperAdminSidebar />
        <div className="flex-1 flex flex-col min-w-0 h-full">
          <header className="h-12 flex items-center px-5 shrink-0 z-10 liquid-glass-subtle rounded-none border-b border-border/30">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors">
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            <div className="ml-4 flex items-center gap-2">
              <span className="text-[10px] uppercase tracking-wider text-purple-500 font-semibold bg-purple-500/10 px-2.5 py-0.5 rounded-full">
                Super Admin
              </span>
            </div>
          </header>
          <main className="flex-1 flex flex-col overflow-hidden p-5 lg:p-6 animate-fade-up">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
