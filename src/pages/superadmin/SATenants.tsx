// ============================================================
// NessaStay PMS — Super Admin: Tenant Management
// ============================================================

import { useState } from "react";
import { SuperAdminLayout } from "@/components/SuperAdminLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { MOCK_TENANTS, MOCK_PROPERTIES, MOCK_USERS, MOCK_SUBSCRIPTIONS } from "@/lib/mock-data/tenants";
import { Tenant, Property, User, Subscription, PLAN_LABELS } from "@/lib/types/auth";
import { generateUsername, encryptAES256, DEFAULT_PASSWORD } from "@/lib/services/crypto-service";
import { Building2, MapPin, Users, CreditCard, ChevronDown, ChevronUp, KeyRound, CheckCircle2, AlertCircle, Plus } from "lucide-react";
import { toast } from "sonner";

const SATenants = () => {
  const [tenants, setTenants] = useState<Tenant[]>([...MOCK_TENANTS]);
  const [properties, setProperties] = useState<Property[]>([...MOCK_PROPERTIES]);
  const [subs, setSubs] = useState<Subscription[]>([...MOCK_SUBSCRIPTIONS]);
  const [expandedTenant, setExpandedTenant] = useState<string | null>(null);

  // Dialog state
  const [showCreateProperty, setShowCreateProperty] = useState(false);
  const [selectedTenantId, setSelectedTenantId] = useState<string>("");

  // Form state — Property
  const [propName, setPropName] = useState("");
  const [propCity, setPropCity] = useState("");
  const [propRooms, setPropRooms] = useState("");

  const handleGenerateCredentials = (tenant: Tenant, sub?: Subscription) => {
    if (!sub || sub.paymentStatus !== "Pagado") {
      toast.error("Acceso Bloqueado: La empresa debe tener el pago confirmado para generar credenciales.", {
        icon: <AlertCircle className="h-4 w-4 text-destructive" />
      });
      return;
    }

    if (!tenant.adminContact) {
      toast.error("No hay datos de contacto administrativo para esta empresa.");
      return;
    }

    const { firstName, lastName, docNumber } = tenant.adminContact;
    const adminUsername = generateUsername(firstName, lastName, docNumber);
    
    // Check if user already exists
    const existing = MOCK_USERS.find(u => u.tenantId === tenant.id && u.role === "tenant_admin");
    if (existing) {
      toast.info(`Las credenciales para @${existing.username} ya fueron generadas previamente.`);
      return;
    }

    const adminUser: User = {
      id: `u${Date.now()}`,
      tenantId: tenant.id,
      propertyId: "",
      email: `${adminUsername}@${tenant.slug}.nessastay.com`,
      username: adminUsername,
      docNumber: docNumber,
      password: DEFAULT_PASSWORD,
      encryptedPassword: encryptAES256(DEFAULT_PASSWORD),
      mustChangePassword: true,
      loginCount: 0,
      firstName,
      lastName,
      role: "tenant_admin",
      avatarSkin: "m1",
      primaryColor: "215 90% 56%",
      active: true,
      createdAt: new Date(),
    };
    
    MOCK_USERS.push(adminUser);
    toast.success(`¡Credenciales Generadas! @${adminUsername} ahora puede acceder.`, {
      description: `Contraseña temporal: ${DEFAULT_PASSWORD}`,
      duration: 10000
    });
  };

  const handleCreateProperty = () => {
    if (!propName.trim() || !propCity.trim() || !selectedTenantId) {
      toast.error("Completa todos los campos");
      return;
    }
    const tenant = tenants.find((t) => t.id === selectedTenantId);
    const sub = subs.find(s => s.tenantId === selectedTenantId);
    const existingProps = properties.filter((p) => p.tenantId === selectedTenantId);
    const limit = sub?.maxBranches || 1;

    if (existingProps.length >= limit) {
      toast.error(`Esta empresa tiene contratadas máximo ${limit} sede(s). Solicita upgrade si requiere más.`);
      return;
    }

    const newProperty: Property = {
      id: `p${Date.now()}`,
      tenantId: selectedTenantId,
      name: propName,
      address: "",
      city: propCity,
      country: "Colombia",
      phone: "",
      roomCount: Number(propRooms) || 10,
      active: true,
    };
    setProperties((prev) => [...prev, newProperty]);
    setShowCreateProperty(false);
    setPropName("");
    setPropCity("");
    setPropRooms("");
    toast.success(`Sede "${newProperty.name}" creada exitosamente`);
  };

  return (
    <SuperAdminLayout>
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Gestión de Empresas</h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">
                Administra las empresas que han formalizado la suscripción
                </p>
              </div>
            </div>

          {/* Tenant list */}
          <div className="space-y-4">
            {tenants.map((tenant) => {
              const props = properties.filter((p) => p.tenantId === tenant.id);
              const users = MOCK_USERS.filter((u) => u.tenantId === tenant.id);
              const sub = subs.find((s) => s.tenantId === tenant.id);
              const isExpanded = expandedTenant === tenant.id;

              return (
                <GlassCard key={tenant.id}>
                  {/* Tenant header */}
                  <button
                    onClick={() => setExpandedTenant(isExpanded ? null : tenant.id)}
                    className="w-full flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 rounded-xl bg-purple-500/10 flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-purple-500" />
                      </div>
                      <div className="text-left">
                        <p className="text-[14px] font-semibold">{tenant.name}</p>
                        <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {props.length} sede(s)
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" /> {users.length} usuario(s)
                          </span>
                          <span className="flex items-center gap-1">
                            <CreditCard className="h-3 w-3" /> 
                            {sub?.subscriptionDetails || PLAN_LABELS[tenant.plan]}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {/* Payment Status Indicator */}
                      <div className="text-right hidden sm:block">
                        <span
                          className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border ${
                            sub?.paymentStatus === "Pagado"
                              ? "bg-green-500/10 text-green-600 border-green-500/20"
                              : "bg-amber-500/10 text-amber-600 border-amber-500/20"
                          }`}
                        >
                          {sub?.paymentStatus === "Pagado" ? (
                            <><CheckCircle2 className="h-2.5 w-2.5 mr-1" /> Pagado</>
                          ) : (
                            <><AlertCircle className="h-2.5 w-2.5 mr-1" /> Pendiente</>
                          )}
                        </span>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-border/40 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-[12px] font-medium text-muted-foreground uppercase tracking-wider">
                          Infraestructura: {props.length} / {sub?.maxBranches || 1} Sedes Contratadas
                        </p>
                        <div className="flex items-center gap-2">
                           {/* Generate Credentials Button - Strictly Blocked */}
                           <Button
                            variant={sub?.paymentStatus === "Pagado" ? "default" : "secondary"}
                            size="sm"
                            className={`h-8 text-[12px] gap-2 ${sub?.paymentStatus !== "Pagado" ? "opacity-50 grayscale" : "shadow-md shadow-primary/10"}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleGenerateCredentials(tenant, sub);
                            }}
                          >
                            <KeyRound className="h-3.5 w-3.5" /> Generar Credenciales
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 text-[12px] gap-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTenantId(tenant.id);
                              setShowCreateProperty(true);
                            }}
                          >
                            <Plus className="h-3 w-3" /> Sede
                          </Button>
                        </div>
                      </div>
                  {/* Property list */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        {props.map((prop) => {
                          const propUsers = MOCK_USERS.filter((u) => u.propertyId === prop.id);
                          return (
                            <div
                              key={prop.id}
                              className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/30 hover:border-primary/20 transition-all"
                            >
                              <div>
                                <p className="text-[13px] font-medium">{prop.name}</p>
                                <p className="text-[11px] text-muted-foreground">
                                  {prop.city} · {prop.roomCount} habs · {propUsers.length} emp.
                                </p>
                              </div>
                              <span className="h-2 w-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                            </div>
                          );
                        })}
                      </div>
                      {props.length === 0 && (
                        <div className="py-8 text-center bg-muted/10 rounded-xl border border-dashed border-border/40">
                          <Building2 className="h-8 w-8 text-muted-foreground/20 mx-auto mb-2" />
                          <p className="text-[12px] text-muted-foreground">
                            No se han configurado las sedes físicas todavía
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>
        </div>
      </ScrollArea>

      {/* Create Property Dialog */}
      <Dialog open={showCreateProperty} onOpenChange={setShowCreateProperty}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Nueva Sede</DialogTitle>
            <DialogDescription>
              Agrega un hotel o sede a la empresa seleccionada
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="space-y-1.5">
              <Label>Nombre de la Sede</Label>
              <Input
                value={propName}
                onChange={(e) => setPropName(e.target.value)}
                placeholder="Ej. Hotel Playa Norte"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Ciudad</Label>
              <Input
                value={propCity}
                onChange={(e) => setPropCity(e.target.value)}
                placeholder="Ej. Santa Marta"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Número de Habitaciones</Label>
              <Input
                type="number"
                value={propRooms}
                onChange={(e) => setPropRooms(e.target.value)}
                placeholder="Ej. 30"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateProperty(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateProperty}>Crear Sede</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SuperAdminLayout>
  );
};

export default SATenants;
