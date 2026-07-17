import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, UserCircle, ArrowRight, Zap } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { ROLE_LABELS, UserRole } from "@/lib/types/auth";
import { ScrollArea } from "@/components/ui/scroll-area";

// Quick-access demo accounts
const DEMO_ACCOUNTS: { login: string; password: string; role: UserRole; label: string; emoji: string }[] = [
  { login: "dev@nessastay.com", password: "admin123", role: "super_admin", label: "Super Admin", emoji: "👑" },
  { login: "admin@hotelcaribe.com", password: "admin123", role: "tenant_admin", label: "Admin Hotel", emoji: "🏨" },
  { login: "subadmin@hotelcaribe.com", password: "sub123", role: "sub_admin", label: "Sub-Admin", emoji: "🏢" },
  { login: "recepcion@hotelcaribe.com", password: "recep123", role: "receptionist", label: "Recepcionista", emoji: "🛎️" },
  { login: "limpieza@hotelcaribe.com", password: "limp123", role: "housekeeper", label: "Housekeeping", emoji: "✨" },
  { login: "mesero@hotelcaribe.com", password: "mesa123", role: "waiter", label: "Mesero", emoji: "🍽️" },
  { login: "chef@hotelcaribe.com", password: "chef123", role: "chef", label: "Chef", emoji: "👨‍🍳" },
];

function getRedirectPath(role: UserRole): string {
  switch (role) {
    case "super_admin": return "/superadmin/dashboard";
    case "tenant_admin":
    case "sub_admin": return "/admin/dashboard";
    case "receptionist": return "/app/dashboard";
    case "housekeeper": return "/app/housekeeping";
    case "waiter":
    case "chef": return "/app/restaurant";
    default: return "/app/dashboard";
  }
}

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // DEV NOTE: Las cuentas demo son visibles durante desarrollo.
  // Ocultar antes del lanzamiento con el atajo Ctrl+Shift+D.
  const [showDemo, setShowDemo] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        setShowDemo(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    performLogin(loginId, password);
  };

  const performLogin = async (id: string, pass: string) => {
    setIsLoading(true);
    try {
      const result = await login(id, pass);

      if (result.success) {
        // Check if password change is required
        if (result.requiresPasswordChange) {
          toast.warning("Cambio de contraseña requerido", {
            description: "Debes actualizar tu contraseña antes de continuar.",
          });
          navigate("/change-password");
          return;
        }

        const account = DEMO_ACCOUNTS.find((a) => a.login === id);
        const role = account?.role || "receptionist";
        toast.success("Sesión iniciada correctamente", {
          description: `Bienvenido como ${ROLE_LABELS[role]}`,
        });
        navigate(getRedirectPath(role));
      } else {
        toast.error("Error de autenticación", {
          description: result.error,
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = (account: (typeof DEMO_ACCOUNTS)[0]) => {
    setLoginId(account.login);
    setPassword(account.password);
    performLogin(account.login, account.password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-secondary via-muted/50 to-accent dark:from-background dark:via-secondary/30 dark:to-background">
      {/* Ambient blobs */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[100px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] rounded-full bg-info/10 blur-[100px]" />
      <div className="absolute top-[30%] right-[20%] w-[300px] h-[300px] rounded-full bg-accent/20 blur-[80px]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-[420px] mx-4"
      >
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="h-16 w-16 mx-auto mb-4 flex items-center justify-center">
            <img src="/logo.svg" alt="NessaStay Logo" className="h-full w-full object-contain drop-shadow-xl" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            NessaStay
          </h1>
          <p className="text-[13px] text-muted-foreground mt-1">
            Property Management System — Multi-Tenant SaaS
          </p>
        </motion.div>

        {/* Glass card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="liquid-glass-strong ios-rounded p-7"
        >
          <h2 className="text-lg font-semibold text-foreground mb-1">
            Iniciar sesión
          </h2>
          <p className="text-[13px] text-muted-foreground mb-6">
            Ingresa tu usuario o correo electrónico
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <Label
                htmlFor="login"
                className="text-[12px] font-medium text-muted-foreground"
              >
                Usuario o Email
              </Label>
              <div className="relative">
                <UserCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="login"
                  type="text"
                  placeholder="juan.perez1234 o usuario@hotel.com"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-background/60 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="password"
                className="text-[12px] font-medium text-muted-foreground"
              >
                Contraseña
              </Label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-background/60 border-border/50 focus:border-primary/50 focus:ring-primary/20 transition-all"
                />
              </div>
              <p className="text-[10px] text-muted-foreground/70 mt-1">
                ¿Olvidaste tu contraseña? Solicita a tu Administrador un restablecimiento de credenciales.
              </p>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-xl font-medium text-[14px] shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/25 group"
            >
              {isLoading ? "Ingresando..." : "Ingresar"}
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Button>
          </form>
        </motion.div>

        {/* Quick Access */}
        {showDemo && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.3 }}
            className="mt-4 liquid-glass ios-rounded p-4"
          >
          <div className="flex items-center gap-2 mb-3">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            <span className="text-[12px] font-medium text-muted-foreground">
              Acceso Rápido (Demo)
            </span>
          </div>
          <ScrollArea className="max-h-[200px]">
            <div className="grid grid-cols-2 gap-1.5">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.login}
                  onClick={() => handleQuickLogin(account)}
                  disabled={isLoading}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-left hover:bg-accent/60 transition-all duration-200 group disabled:opacity-50"
                >
                  <span className="text-base">{account.emoji}</span>
                  <div>
                    <div className="text-[12px] font-medium group-hover:text-foreground transition-colors">
                      {account.label}
                    </div>
                    <div className="text-[10px] text-muted-foreground truncate max-w-[120px]">
                      {account.login}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default Login;
