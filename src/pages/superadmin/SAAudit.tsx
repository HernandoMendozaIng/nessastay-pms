// ============================================================
// NessaStay PMS — Super Admin: Auditoría de Credenciales
// ============================================================

import { useState, useMemo } from "react";
import { SuperAdminLayout } from "@/components/SuperAdminLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { MOCK_USERS, MOCK_TENANTS, MOCK_PROPERTIES } from "@/lib/mock-data/tenants";
import { ROLE_LABELS, UserRole } from "@/lib/types/auth";
import { useAuth } from "@/contexts/AuthContext";
import { encryptAES256, DEFAULT_PASSWORD } from "@/lib/services/crypto-service";
import { ShieldAlert, Search, Users, Copy, KeyRound, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";

const SAAudit = () => {
  const { resetUserPassword } = useAuth();
  const [search, setSearch] = useState("");
  const [filterTenant, setFilterTenant] = useState<string>("all");
  const [filterRole, setFilterRole] = useState<string>("all");
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<typeof MOCK_USERS[0] | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState("");
  
  // Local state to trigger re-renders since MOCK_USERS mutations wouldn't naturally
  const [tick, setTick] = useState(0);

  const filteredUsers = useMemo(() => {
    let result = [...MOCK_USERS]; // Re-compute on tick

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (u) =>
          u.firstName.toLowerCase().includes(q) ||
          u.lastName.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.docNumber.includes(q)
      );
    }

    if (filterTenant !== "all") {
      result = result.filter((u) => u.tenantId === filterTenant);
    }

    if (filterRole !== "all") {
      result = result.filter((u) => u.role === filterRole);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    return result.map(u => ({...u, _tick: tick})); // Force useMemo refresh if tick changes
  }, [search, filterTenant, filterRole, tick]);

  const handleManagePassword = (user: typeof MOCK_USERS[0]) => {
    setSelectedUser(user);
    setNewPasswordValue("");
    setShowPasswordModal(true);
  };

  const handleForceReset = () => {
    if (!selectedUser) return;
    resetUserPassword(selectedUser.id);
    toast.success(`Credenciales restablecidas a default (${DEFAULT_PASSWORD})`, {
      description: "El usuario deberá cambiar la contraseña en su próximo inicio de sesión."
    });
    setTick(t => t + 1);
    setShowPasswordModal(false);
  };

  const handleOverwritePassword = () => {
    if (!selectedUser || !newPasswordValue.trim()) return;

    console.log("═══════════════════════════════════════════════════════════");
    console.log("🔒 AUDIT — Sobrescritura de contraseña");
    console.log(`   Usuario: @${selectedUser.username}`);

    const userRef = MOCK_USERS.find(u => u.id === selectedUser.id);
    if (userRef) {
      userRef.password = newPasswordValue.trim();
      userRef.encryptedPassword = encryptAES256(userRef.password);
      userRef.mustChangePassword = true; // Force them to change it
      setTick(t => t + 1);
      toast.success("Contraseña sobrescrita exitosamente");
      console.log(`   ✅ Contraseña actualizada (mustChangePassword = true)`);
    } else {
      toast.error("Error al actualizar contraseña");
    }

    console.log("═══════════════════════════════════════════════════════════");
    setShowPasswordModal(false);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copiado al portapapeles`);
  };

  const allRoles: UserRole[] = ["super_admin", "tenant_admin", "sub_admin", "receptionist", "housekeeper", "waiter", "chef"];

  return (
    <SuperAdminLayout>
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Auditoría de Credenciales</h1>
            <p className="text-muted-foreground text-[13px] mt-0.5">
              Gestión segura de identidades y reseteo forzado. Cero contraseñas en texto plano.
            </p>
          </div>

          {/* Warning card */}
          <GlassCard className="bg-red-500/5 border-red-500/20">
            <div className="flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-medium text-red-600 dark:text-red-400">
                  Política de Privacidad (Zero-Knowledge Limitado)
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Por diseño y cumplimiento de seguridad, no es posible ver las contraseñas actuales de los usuarios en texto plano.
                  Puedes auditar su firma cifrada (AES-256) o emitir una nueva contraseña de emergencia.
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, username, email o documento..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Select value={filterTenant} onValueChange={setFilterTenant}>
              <SelectTrigger className="w-full sm:w-[200px] h-9">
                <SelectValue placeholder="Empresa" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las empresas</SelectItem>
                {MOCK_TENANTS.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-full sm:w-[180px] h-9">
                <SelectValue placeholder="Rol" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los roles</SelectItem>
                {allRoles.map((r) => (
                  <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Users Table */}
          <GlassCard>
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-purple-500" />
              <h3 className="text-[14px] font-semibold">
                Todos los usuarios ({filteredUsers.length})
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Usuario
                    </th>
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium hidden md:table-cell">
                      Username
                    </th>
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium hidden lg:table-cell">
                      Empresa / Sede
                    </th>
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Rol
                    </th>
                    <th className="text-left py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium hidden sm:table-cell">
                      Estado
                    </th>
                    <th className="text-right py-2.5 px-3 text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => {
                    const tenant = MOCK_TENANTS.find((t) => t.id === user.tenantId);
                    const property = MOCK_PROPERTIES.find((p) => p.id === user.propertyId);

                    return (
                      <tr
                        key={user.id}
                        className="border-b border-border/20 hover:bg-muted/20 transition-colors"
                      >
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-[12px] font-medium shrink-0">
                              {user.firstName[0]}{user.lastName[0]}
                            </div>
                            <div>
                              <p className="font-medium text-[12px]">{user.firstName} {user.lastName}</p>
                              <p className="text-[10px] text-muted-foreground">Doc: {user.docNumber}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 hidden md:table-cell">
                          <button
                            onClick={() => copyToClipboard(user.username, "Username")}
                            className="font-mono text-[11px] text-primary hover:text-primary/80 flex items-center gap-1"
                          >
                            @{user.username}
                            <Copy className="h-2.5 w-2.5" />
                          </button>
                        </td>
                        <td className="py-3 px-3 hidden lg:table-cell">
                          <p className="text-[12px]">{tenant?.name || "SaaS"}</p>
                          <p className="text-[10px] text-muted-foreground">{property?.name || "Plataforma"}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className="bg-purple-500/10 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-full text-[10px] font-medium">
                            {ROLE_LABELS[user.role]}
                          </span>
                        </td>
                        <td className="py-3 px-3 hidden sm:table-cell">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${
                                user.active
                                  ? "bg-green-500/15 text-green-600"
                                  : "bg-gray-500/15 text-gray-500"
                              }`}
                            >
                              {user.active ? "Activo" : "Inactivo"}
                            </span>
                            {user.mustChangePassword && (
                              <span className="text-[9px] bg-amber-500/15 text-amber-600 px-1.5 py-0.5 rounded-full cursor-help" title="Cambio de contraseña pendiente">
                                🔑 Pendiente
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-[11px] gap-1"
                            onClick={() => handleManagePassword(user)}
                          >
                            <KeyRound className="h-3 w-3" />
                            <span className="hidden sm:inline">Gestionar Clave</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredUsers.length === 0 && (
              <p className="text-center text-muted-foreground text-[13px] py-8">
                No se encontraron usuarios
              </p>
            )}
          </GlassCard>
        </div>
      </ScrollArea>

      {/* Password Management Modal */}
      <Dialog open={showPasswordModal} onOpenChange={setShowPasswordModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-amber-500" />
              Gestión de Credenciales
            </DialogTitle>
            <DialogDescription>
              Reseteo forzado o asignación manual de nueva contraseña
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-4 py-3">
              {/* User info */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/40">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-[14px] font-bold">
                  {selectedUser.firstName[0]}{selectedUser.lastName[0]}
                </div>
                <div>
                  <p className="text-[13px] font-medium">{selectedUser.firstName} {selectedUser.lastName}</p>
                  <p className="text-[11px] text-muted-foreground">@{selectedUser.username} · {ROLE_LABELS[selectedUser.role]}</p>
                </div>
              </div>

              {/* Encrypted value */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-muted-foreground flex justify-between">
                  <span>Firma Actual Cifrada (AES-256):</span>
                </p>
                <div className="p-2 bg-muted/30 rounded-lg font-mono text-[10px] text-muted-foreground break-all border border-border/30">
                  {selectedUser.encryptedPassword}
                </div>
              </div>

              <div className="h-px bg-border/50 my-2"></div>
              
              <div className="space-y-3 pb-2">
                <Button variant="secondary" className="w-full gap-2 text-[12px] h-9" onClick={handleForceReset}>
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restaurar a Default ({DEFAULT_PASSWORD})
                </Button>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border/50"></span></div>
                  <div className="relative flex justify-center text-[10px] uppercase font-medium"><span className="bg-background px-2 text-muted-foreground">O sobrescribir manualmente</span></div>
                </div>

                <div className="flex gap-2">
                  <Input 
                    type="text" 
                    placeholder="Escribe la nueva contraseña..." 
                    className="h-9 text-[12px] font-mono"
                    value={newPasswordValue}
                    onChange={(e) => setNewPasswordValue(e.target.value)}
                  />
                  <Button 
                    className="h-9 px-3 gap-1.5 shrink-0" 
                    onClick={handleOverwritePassword}
                    disabled={!newPasswordValue.trim()}
                  >
                    <Save className="h-3.5 w-3.5" />
                    Aplicar
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground text-center">
                  Al cambiar, se obligará al usuario a establecer una nueva contraseña segura tras iniciar sesión.
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </SuperAdminLayout>
  );
};

export default SAAudit;
