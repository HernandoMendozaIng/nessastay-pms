// ============================================================
// NessaStay PMS — Smart Workspace Center (Dialog)
// ============================================================
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AvatarEditor } from "./avatar/AvatarEditor";
import { ColorPicker } from "./theme/ColorPicker";
import { WidgetConfigurator } from "./widgets/WidgetConfigurator";
import { Sparkles, UserCircle, Palette, LayoutDashboard, Type } from "lucide-react";
import { useSmartWorkspace } from "@/contexts/SmartWorkspaceContext";
import { Label } from "@/components/ui/label";

interface SmartWorkspaceCenterProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SmartWorkspaceCenter({ open, onOpenChange }: SmartWorkspaceCenterProps) {
  const { state, updateTheme } = useSmartWorkspace();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0 border-border/40 shadow-2xl rounded-2xl">
        
        {/* Header */}
        <DialogHeader className="p-6 pb-4 border-b border-border/40 bg-muted/20 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 shadow-sm border border-primary/20">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-xl">Smart Workspace</DialogTitle>
              <DialogDescription className="text-xs mt-0.5">
                Personaliza tu entorno de trabajo. Todo se sincroniza automáticamente en la nube.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Content Tabs */}
        <Tabs defaultValue="avatar" className="flex-1 flex flex-col min-h-0">
          <div className="px-6 pt-2 shrink-0">
            <TabsList className="w-full grid grid-cols-4 bg-muted/30">
              <TabsTrigger value="avatar" className="gap-2"><UserCircle className="h-4 w-4" /> Mi Avatar</TabsTrigger>
              <TabsTrigger value="theme" className="gap-2"><Palette className="h-4 w-4" /> Tema Visual</TabsTrigger>
              <TabsTrigger value="widgets" className="gap-2"><LayoutDashboard className="h-4 w-4" /> Dashboard</TabsTrigger>
              <TabsTrigger value="prefs" className="gap-2"><Type className="h-4 w-4" /> Preferencias</TabsTrigger>
            </TabsList>
          </div>
          
          <div className="flex-1 overflow-y-auto p-6">
            <TabsContent value="avatar" className="m-0 border-none outline-none h-full">
              <AvatarEditor />
            </TabsContent>
            
            <TabsContent value="theme" className="m-0 border-none outline-none h-full">
              <ColorPicker />
            </TabsContent>
            
            <TabsContent value="widgets" className="m-0 border-none outline-none h-full">
              <div className="max-w-2xl mx-auto">
                <WidgetConfigurator />
              </div>
            </TabsContent>

            <TabsContent value="prefs" className="m-0 border-none outline-none h-full">
              <div className="max-w-xl mx-auto space-y-8">
                <div className="space-y-4">
                  <Label className="text-sm font-medium">Tamaño de Fuente (Interfaz)</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "sm", label: "Pequeña", preview: "text-sm" },
                      { id: "md", label: "Estándar", preview: "text-base" },
                      { id: "lg", label: "Grande", preview: "text-lg" },
                    ].map(size => (
                      <button
                        key={size.id}
                        onClick={() => updateTheme({ fontSize: size.id as "sm"|"md"|"lg" })}
                        className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${state.theme.fontSize === size.id ? 'border-primary bg-primary/5' : 'border-border/40 hover:border-border'}`}
                      >
                        <span className={`${size.preview} font-medium`}>Aa</span>
                        <span className="text-[11px] text-muted-foreground">{size.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-sm font-medium">Idioma del Sistema</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "es", label: "Español (ES)" },
                      { id: "en", label: "English (US)" },
                      { id: "pt", label: "Português (BR)" },
                    ].map(lang => (
                      <button
                        key={lang.id}
                        onClick={() => updateTheme({ language: lang.id as "es"|"en"|"pt" })}
                        className={`p-3 rounded-xl border-2 transition-all ${state.theme.language === lang.id ? 'border-primary bg-primary/5 font-medium' : 'border-border/40 hover:border-border text-muted-foreground'}`}
                      >
                        <span className="text-[13px]">{lang.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>

      </DialogContent>
    </Dialog>
  );
}
