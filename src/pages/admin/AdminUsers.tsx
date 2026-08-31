// ============================================================
// NessaStay PMS — Admin: User Management (v2: No-Email, Auto-Username)
// ============================================================


import { useState, useMemo, useEffect } from "react";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/empty-state";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/contexts/AuthContext";
import { MOCK_PROPERTIES } from "@/services/tenants.service";
import { User, UserRole, ROLE_LABELS } from "@/lib/types/auth";
import { AVAILABLE_REPORTS, REPORT_CATEGORIES, ReportCategory } from "@/lib/types/reports";
import { generateUsername } from "@/lib/services/crypto-service";
import { DEFAULT_PASSWORD_PLAIN } from "@/services/auth.service";
import { createUser, getUsersByTenantId, updateUser } from "@/services/users.service";
import { Users, Plus, Pencil, Trash2, RotateCcw, Copy, KeyRound } from "lucide-react";
import { toast } from "sonner";

const OPERATIONAL_ROLES: UserRole[] = ["sub_admin", "receptionist", "housekeeper", "waiter", "chef"];

const AdminUsers = () => {
  const { session, resetUserPassword } = useAuth();
  const tenantId = session?.tenant.id || "";
  const tenantProperties = MOCK_PROPERTIES.filter((p) => p.tenantId === tenantId);

  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    getUsersByTenantId(tenantId).then((data) => {
      setUsers(data.filter(u => u.role !== "super_admin" && u.id !== session?.user.id));
    });
  }, [tenantId, session?.user.id]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form
  const [formFirstName, setFormFirstName] = useState("");
  const [formLastName, setFormLastName] = useState("");
  const [formDocNumber, setFormDocNumber] = useState("");
  const [formRole, setFormRole] = useState<UserRole>("receptionist");
  const [formPropertyId, setFormPropertyId] = useState(tenantProperties[0]?.id || "");
  const [formAllowedReports, setFormAllowedReports] = useState<string[]>([]);

  // Auto-generated username preview
  const autoUsername = useMemo(() => {
    if (formFirstName && formLastName && formDocNumber.length >= 4) {
      return generateUsername(formFirstName, formLastName, formDocNumber);
    }
    return "";
  }, [formFirstName, formLastName, formDocNumber]);

  const resetForm = () => {
    setFormFirstName("");
    setFormLastName("");
    setFormDocNumber("");
    setFormRole("receptionist");
    setFormPropertyId(tenantProperties[0]?.id || "");
    setFormAllowedReports([]);
    setEditingUser(null);
  };

  const openEditDialog = (user: User) => {
    setEditingUser(user);
    setFormFirstName(user.firstName);
    setFormLastName(user.lastName);
    setFormDocNumber(user.docNumber);
    setFormRole(user.role);
    setFormPropertyId(user.propertyId);
    setFormAllowedReports(user.allowedReports || []);
    setShowCreate(true);
  };

  const handleSave = async () => {
    if (!formFirstName || !formLastName || !formDocNumber) {
      toast.error("Por favor completa los campos obligatorios");
      return;
    }

    if (editingUser) {
      // Editar
      const success = await updateUser(editingUser.id, {
        firstName: formFirstName,
        lastName: formLastName,
        role: formRole,
        allowedReports: formRole === "receptionist" ? formAllowedReports : undefined,
      });
      if (success) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === editingUser.id
              ? { ...u, firstName: formFirstName, lastName: formLastName, role: formRole, allowedReports: formRole === "receptionist" ? formAllowedReports : undefined }
              : u
          )
        );
        toast.success("Usuario actualizado exitosamente");
        setShowCreate(false);
        resetForm();
      }
    } else {
      // Crear
      const username = autoUsername;
      const newUser = await createUser({
        tenantId,
        propertyId: formPropertyId,
        email: `${username}@${session?.tenant.slug || "hotel"}.nessastay.com`,
        docNumber: formDocNumber,
        password: DEFAULT_PASSWORD_PLAIN,
        firstName: formFirstName,
        lastName: formLastName,
        role: formRole,
        avatarSkin: "m1",
        primaryColor: session?.user.primaryColor || "215 90% 56%",
        allowedReports: formRole === "receptionist" ? formAllowedReports : undefined,
      });

      setUsers((prev) => [...prev, newUser]);

      toast.success("Empleado creado exitosamente", {
        description: `Username: @${username} — Contraseña temporal: ${DEFAULT_PASSWORD_PLAIN}`,
        duration: 8000,
      });
    }

    setShowCreate(false);
    resetForm();
  };

  const handleDelete = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
    toast.success("Usuario eliminado");
  };

  const handleToggleActive = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u))
    );
  };

  const handleResetPassword = async (user: User) => {
    const success = await resetUserPassword(user.id);
    if (success) {
      toast.success(`Credenciales restablecidas para @${user.username}`, {
        description: `Nueva contraseña temporal: ${DEFAULT_PASSWORD_PLAIN}`,
        duration: 6000,
      });
    } else {
      toast.error("Error al restablecer credenciales");
    }
  };

  const copyUsername = (username: string) => {
    navigator.clipboard.writeText(username);
    toast.success(`@${username} copiado al portapapeles`);
  };

  return (
    <div className="h-full w-full">
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Gestión de Usuarios</h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">
                Crea credenciales sin email — El sistema genera el username automáticamente
              </p>
            </div>
            <Button
              onClick={() => {
                resetForm();
                setShowCreate(true);
              }}
              className="gap-2"
            >
              <Plus className="h-4 w-4" /> Nuevo Empleado
            </Button>
          </div>

          {/* Info card */}
          <GlassCard className="bg-blue-500/5 border-blue-500/20">
            <div className="flex items-start gap-3">
              <KeyRound className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-medium">Sistema de credenciales sin email</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Al crear un empleado, el sistema genera un <strong>username</strong> automático
                  (nombre.apellido + últimos 4 dígitos del documento) y asigna la contraseña temporal <code className="bg-muted px-1 rounded text-[10px]">{DEFAULT_PASSWORD_PLAIN}</code>.
                  El empleado deberá cambiarla en su primer inicio de sesión.
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-primary" />
              <h3 className="text-[14px] font-semibold">
                Empleados ({users.length})
              </h3>
            </div>

            <div className="space-y-2">
              {users.map((user) => {
                const property = tenantProperties.find((p) => p.id === user.propertyId);
                return (
                  <div
                    key={user.id}
                    className={`flex items-center justify-between p-3 rounded-xl border border-border/40 hover:bg-muted/20 transition-colors ${!user.active ? "opacity-50" : ""}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-[14px] font-medium">
                        {user.firstName[0]}{user.lastName[0]}
                      </div>
                      <div>
                        <p className="text-[13px] font-medium">
                          {user.firstName} {user.lastName}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => copyUsername(user.username)}
                            className="text-[11px] text-primary hover:text-primary/80 flex items-center gap-0.5 transition-colors"
                          >
                            @{user.username}
                            <Copy className="h-2.5 w-2.5" />
                          </button>
                          <span className="text-[10px] text-muted-foreground">·</span>
                          <span className="text-[10px] text-muted-foreground">{property?.name || "—"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium hidden sm:inline-flex">
                        {ROLE_LABELS[user.role]}
                      </span>
                      {user.mustChangePassword && (
                        <span className="text-[9px] bg-amber-500/15 text-amber-600 px-1.5 py-0.5 rounded-full font-medium">
                          Cambio pendiente
                        </span>
                      )}
                      <Switch
                        checked={user.active}
                        onCheckedChange={() => handleToggleActive(user.id)}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-amber-600 hover:text-amber-700"
                        onClick={() => handleResetPassword(user)}
                        title="Restablecer credenciales"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => openEditDialog(user)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar empleado?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer. El empleado {user.firstName} {user.lastName} perderá el acceso al sistema permanentemente.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(user.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                );
              })}
              {users.length === 0 && (
                <div className="py-6">
                  <EmptyState 
                    icon={Users} 
                    title="Sin empleados" 
                    description="Crea tu primer empleado para otorgarle acceso al sistema." 
                    variant="default" 
                    color="primary" 
                  />
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </ScrollArea>

      {/* Create/Edit User Dialog */}
      <Dialog open={showCreate} onOpenChange={(v) => { if (!v) { setShowCreate(false); resetForm(); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingUser ? "Editar Empleado" : "Nuevo Empleado"}
            </DialogTitle>
            <DialogDescription>
              {editingUser
                ? "Modifica los datos del empleado"
                : "El sistema generará las credenciales automáticamente"
              }
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[12px]">Nombres *</Label>
                <Input value={formFirstName} onChange={(e) => setFormFirstName(e.target.value)} className="h-9" placeholder="Juan" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[12px]">Apellidos *</Label>
                <Input value={formLastName} onChange={(e) => setFormLastName(e.target.value)} className="h-9" placeholder="Pérez" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-[12px]">Número de Documento *</Label>
              <Input
                value={formDocNumber}
                onChange={(e) => setFormDocNumber(e.target.value)}
                className="h-9"
                placeholder="1234567890"
              />
            </div>

            {/* Auto-generated username preview */}
            {autoUsername && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-primary/5 border border-primary/20">
                <UserCircleIcon className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-[10px] text-muted-foreground">Username generado:</p>
                  <p className="text-[13px] font-mono font-medium text-primary">@{autoUsername}</p>
                </div>
              </div>
            )}

            {!editingUser && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/5 border border-amber-500/20">
                <KeyRound className="h-4 w-4 text-amber-600" />
                <div>
                  <p className="text-[10px] text-muted-foreground">Contraseña por defecto:</p>
                  <p className="text-[13px] font-mono font-medium">{DEFAULT_PASSWORD_PLAIN}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">Se solicitará cambio en el primer login</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[12px]">Rol *</Label>
                <Select value={formRole} onValueChange={(v) => setFormRole(v as UserRole)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {OPERATIONAL_ROLES.map((role) => (
                      <SelectItem key={role} value={role}>{ROLE_LABELS[role]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[12px]">Sede *</Label>
                <Select value={formPropertyId} onValueChange={setFormPropertyId}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {tenantProperties.map((p) => (
                      <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {formRole === "receptionist" && (
              <div className="space-y-3 pt-2 border-t border-border/40">
                <div>
                  <Label className="text-[13px] font-semibold text-primary">Permisos de Informes</Label>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Selecciona qué informes podrá generar este recepcionista.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[200px] overflow-y-auto pr-2">
                  {Object.entries(REPORT_CATEGORIES).map(([catKey, catName]) => {
                    const catReports = AVAILABLE_REPORTS.filter(r => r.category === catKey);
                    if (catReports.length === 0) return null;
                    return (
                      <div key={catKey} className="space-y-2">
                        <p className="text-[11px] font-bold text-muted-foreground uppercase">{catName}</p>
                        <div className="space-y-2">
                          {catReports.map(report => (
                            <div key={report.id} className="flex items-start space-x-2">
                              <Checkbox 
                                id={`chk-${report.id}`} 
                                checked={formAllowedReports.includes(report.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setFormAllowedReports(prev => [...prev, report.id]);
                                  } else {
                                    setFormAllowedReports(prev => prev.filter(id => id !== report.id));
                                  }
                                }}
                              />
                              <div className="grid gap-0.5 leading-none mt-0.5">
                                <label htmlFor={`chk-${report.id}`} className="text-[12px] font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer">
                                  {report.name}
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowCreate(false); resetForm(); }}>Cancelar</Button>
            <Button onClick={handleSave}>{editingUser ? "Guardar Cambios" : "Crear Empleado"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Inline icon to avoid extra import
function UserCircleIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="10" r="3" />
      <path d="M7 20.662V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.662" />
    </svg>
  );
}

export default AdminUsers;
