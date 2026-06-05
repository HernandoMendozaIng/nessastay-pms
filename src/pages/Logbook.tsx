import { useState, useEffect } from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen, Send, AlertCircle, Filter, MessageSquareQuote, EyeOff } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { ROLE_LABELS } from "@/lib/types/auth";
import { toast } from "sonner";

type LogPriority = "Normal" | "Importante" | "Crítica";

interface LogbookEntry {
  id: string;
  userId: string;
  userName: string;
  roleLabel: string;
  avatarSkin: string;
  primaryColor: string;
  department: string;
  priority: LogPriority;
  content: string;
  createdAt: Date;
}

const DEPARTMENTS = ["Recepción", "Housekeeping", "Mantenimiento", "A&B / Restaurante", "Gerencia", "General"];

const userDepartmentMap: Record<string, string> = {
  receptionist: "Recepción",
  housekeeper: "Housekeeping", // Ama de llaves
  waiter: "A&B / Restaurante",
  chef: "A&B / Restaurante",
  super_admin: "Gerencia",
  tenant_admin: "Gerencia",
  sub_admin: "Gerencia",
};

const initialLogs: LogbookEntry[] = [
  ...Array.from({length: 10}).map((_, i) => ({
    id: `log-seed-${i}`,
    userId: "sys",
    userName: "Sistema",
    roleLabel: "Automático",
    avatarSkin: "bg-gray-200",
    primaryColor: "gray",
    department: DEPARTMENTS[i % DEPARTMENTS.length], // Mantenimiento, Recepción, Housekeeping
    priority: "Normal" as LogPriority,
    content: "Comprobación de filtros y aislamiento número " + i,
    createdAt: new Date(Date.now() - 3600000 * i)
  }))
];

const Logbook = () => {
  const { session } = useAuth();
  const [logs, setLogs] = useState<LogbookEntry[]>(initialLogs);
  const [filterDep, setFilterDep] = useState<string>("Todos");

  const [newContent, setNewContent] = useState("");
  const [newPriority, setNewPriority] = useState<LogPriority>("Normal");
  const [newDepartment, setNewDepartment] = useState<string>("General");

  // Authentication & RBAC Maps
  const userRole = session?.user?.role || "receptionist";
  const userDepto = userDepartmentMap[userRole] || "General";
  const isAdmin = userRole === "tenant_admin" || userRole === "super_admin";

  useEffect(() => {
    // [QA TEST 2]: Isolation logging
    console.log(`✅ [QA TEST 2] Render Bitácora - Usuario: ${session?.user?.firstName} (${userRole}). Departamento Asignado: ${userDepto}`);
    
    // Explicit condition check requested by User for Housekeeper
    if (userRole === "housekeeper") {
      const seesMaintenance = accessibleLogs.some(l => l.department === "Mantenimiento");
      console.log(`✅ [QA TEST] ¿Ama de llaves ve tareas de mantenimiento?: ${seesMaintenance ? "ERROR (VE FILTRACIONES)" : "NO (CORRECTO Aisalamiento Privado)"}`);
    }
  }, [userRole]);

  const handlePostNote = () => {
    if (!newContent.trim()) {
      toast.error("La bitácora no puede estar vacía.");
      return;
    }
    if (!session?.user) return;

    const newLog: LogbookEntry = {
      id: `log-${Date.now()}`,
      userId: session.user.id,
      userName: `${session.user.firstName} ${session.user.lastName}`,
      roleLabel: ROLE_LABELS[session.user.role],
      avatarSkin: session.user.avatarSkin || "bg-primary/20",
      primaryColor: session.user.primaryColor || "primary",
      department: newDepartment,
      priority: newPriority,
      content: newContent,
      createdAt: new Date()
    };

    setLogs(prev => [newLog, ...prev]);
    setNewContent("");
    setNewPriority("Normal");
    setNewDepartment("General");
    
    toast.success("Nota publicada / Entregada.");
  };

  // 1. First Pass: Security Level Read Filtering
  const accessibleLogs = logs.filter(l => {
    if (isAdmin) return true;
    // Employes read what they wrote OR what is designated to their department OR general
    return (l.department === "General" || l.department === userDepto || l.userId === session?.user?.id);
  });

  // 2. Second Pass: UI Filtering selected by the user
  const displayLogs = filterDep === "Todos" 
    ? accessibleLogs 
    : accessibleLogs.filter(l => l.department === filterDep);

  return (
    <DashboardLayout>
      <ScrollArea className="h-full pr-3 pb-8">
        <div className="space-y-6 max-w-4xl mx-auto">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Bitácora Transversal</h1>
            <p className="text-muted-foreground text-[13px] mt-0.5 flex items-center gap-2">
              Feedback y reportes asíncronos {isAdmin ? " (Acceso Total de Admin)" : `(Restringido al área de ${userDepto})`}
            </p>
          </div>

          <GlassCard className="p-4 border-l-4 border-l-primary/60">
            <div className="flex gap-4">
              <div className="hidden sm:flex shrink-0">
                <div className={`h-11 w-11 rounded-full flex items-center justify-center text-lg font-bold shadow-sm ${session?.user?.avatarSkin || 'bg-muted'}`}>
                  {session?.user?.firstName?.[0] || 'U'}{session?.user?.lastName?.[0] || ''}
                </div>
              </div>
              <div className="flex-1 space-y-3">
                <textarea 
                  className="w-full min-h-[90px] rounded-xl border border-input bg-background/50 px-4 py-3 text-[14px] placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary lg:resize-none"
                  placeholder={`Escribe aquí... (Como ${userDepto} puedes enviar notas a CUALQUIER departamento de la lista)`}
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                />
                
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Select value={newDepartment} onValueChange={setNewDepartment}>
                      <SelectTrigger className="w-[140px] h-9 text-[12px]">
                        <SelectValue placeholder="Área Destino" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                      </SelectContent>
                    </Select>

                    <Select value={newPriority} onValueChange={(v) => setNewPriority(v as LogPriority)}>
                      <SelectTrigger className={`w-[130px] h-9 text-[12px] font-medium border-dashed ${newPriority === 'Crítica' ? 'text-red-500 border-red-500/50' : newPriority === 'Importante' ? 'text-amber-500 border-amber-500/50' : ''}`}>
                        <SelectValue placeholder="Prioridad" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Normal">Nota Normal</SelectItem>
                        <SelectItem value="Importante">⭐ Importante</SelectItem>
                        <SelectItem value="Crítica">🚨 Crítica / Urgente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button onClick={handlePostNote} className="h-9 gap-2">
                    <Send className="h-3.5 w-3.5" /> Enviar
                  </Button>
                </div>
              </div>
            </div>
          </GlassCard>

          <div className="flex items-center justify-between px-1">
            <h3 className="text-[14px] font-semibold flex items-center gap-2">
              <MessageSquareQuote className="h-4 w-4 text-muted-foreground" />
              Muro Departamental Privado
            </h3>
            <div className="flex items-center gap-2">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              <Select value={filterDep} onValueChange={setFilterDep}>
                <SelectTrigger className="w-[140px] h-8 text-[11px] bg-transparent border-none shadow-none text-muted-foreground focus:ring-0">
                  <SelectValue placeholder="Filtro Local..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todos">Visibles para mí</SelectItem>
                  {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            {displayLogs.length === 0 ? (
              <div className="p-12 border border-dashed rounded-2xl flex flex-col items-center justify-center text-center opacity-60 bg-muted/20">
                <EyeOff className="h-10 w-10 mb-3 text-muted-foreground" />
                <p className="text-[14px] font-medium">Buzón Seguro Vacío</p>
                <p className="text-[12px] mt-1 text-muted-foreground">Tu rol {isAdmin ? '' : "no tiene permisos de leer otros departamentos, o no"} no hay nada publicado bajo este filtro.</p>
              </div>
            ) : (
              displayLogs.map(log => (
                <GlassCard key={log.id} className={`p-4 transition-all hover:bg-muted/10 border-l-[3px] ${log.priority === 'Crítica' ? 'border-l-red-500 bg-red-500/5' : log.priority === 'Importante' ? 'border-l-amber-500' : 'border-l-transparent'}`}>
                  <div className="flex gap-4">
                    <div className="hidden sm:block shrink-0">
                      <div className={`h-10 w-10 mt-1 rounded-full flex items-center justify-center text-sm font-bold ${log.avatarSkin}`}>
                        {log.userName.substring(0, 2).toUpperCase()}
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[14px] font-bold text-foreground">{log.userName}</span>
                          <span className="text-[11px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full border">
                            {log.roleLabel}
                          </span>
                          <span className="text-[11px] font-semibold text-primary/80">· Destino: {log.department}</span>
                        </div>
                        <span className="text-[11px] text-muted-foreground font-mono">
                          {format(log.createdAt, "dd MMM, HH:mm", { locale: es })}
                        </span>
                      </div>
                      
                      <div className="text-[13.5px] leading-relaxed text-foreground/90 whitespace-pre-wrap">
                        {log.priority === 'Crítica' && (
                          <span className="inline-flex items-center gap-1 font-bold text-red-600 dark:text-red-400 mr-2 uppercase text-[11px] bg-red-100 dark:bg-red-900/30 px-1.5 py-0.5 rounded">
                            <AlertCircle className="h-3 w-3" /> Urgente
                          </span>
                        )}
                        {log.content}
                      </div>
                    </div>
                  </div>
                </GlassCard>
              ))
            )}
          </div>
          
        </div>
      </ScrollArea>
    </DashboardLayout>
  );
};

export default Logbook;
