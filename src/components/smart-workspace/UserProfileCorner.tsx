// ============================================================
// NessaStay PMS — User Profile Corner (Sidebar Integration)
// ============================================================
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useSmartWorkspace } from "@/contexts/SmartWorkspaceContext";
import { ROLE_LABELS } from "@/lib/types/auth";
import { AvatarRenderer } from "./avatar/AvatarRenderer";
import { SmartWorkspaceCenter } from "./SmartWorkspaceCenter";
import { Settings, Sparkles } from "lucide-react";

interface UserProfileCornerProps {
  collapsed: boolean;
}

export function UserProfileCorner({ collapsed }: UserProfileCornerProps) {
  const { session } = useAuth();
  const { state } = useSmartWorkspace();
  const [openConfig, setOpenConfig] = useState(false);

  if (!session) return null;

  return (
    <>
      <div className="p-3 border-t border-border/40 bg-muted/10 relative group shrink-0">
        <button
          onClick={() => setOpenConfig(true)}
          className={`flex items-center gap-3 w-full rounded-xl p-2 transition-all hover:bg-accent/80 hover:shadow-sm border border-transparent hover:border-border/50 text-left ${collapsed ? 'justify-center' : ''}`}
          title="Configurar Smart Workspace"
        >
          {/* Avatar Area */}
          <div className="relative shrink-0">
            <AvatarRenderer 
              config={state.avatar} 
              size={collapsed ? 36 : 42} 
              className="shadow-sm border-2 border-background"
            />
            {/* Status Dot */}
            <div className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-emerald-500 rounded-full border-2 border-background" />
          </div>

          {/* User Info */}
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-semibold text-foreground truncate">
                  {session.user.firstName} {session.user.lastName}
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground truncate uppercase tracking-wider mt-0.5 font-medium">
                {ROLE_LABELS[session.user.role]}
              </p>
            </div>
          )}

          {/* Hover Action Icon */}
          {!collapsed && (
            <div className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="h-7 w-7 rounded-lg bg-background flex items-center justify-center border border-border/50 text-muted-foreground shadow-sm">
                <Settings className="h-3.5 w-3.5" />
              </div>
            </div>
          )}
        </button>
      </div>

      <SmartWorkspaceCenter open={openConfig} onOpenChange={setOpenConfig} />
    </>
  );
}
