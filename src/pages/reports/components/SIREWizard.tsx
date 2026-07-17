// ============================================================
// NessaStay PMS — SIRE Wizard Component
// ============================================================
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { SIRE_STEPS, SIREStepStatus } from "@/lib/types/reports";
import { CheckCircle2, Circle, Loader2, ShieldCheck, XCircle } from "lucide-react";

interface SIREWizardProps {
  onComplete: () => void;
  onCancel: () => void;
}

export function SIREWizard({ onComplete, onCancel }: SIREWizardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [stepsState, setStepsState] = useState<{ status: SIREStepStatus }[]>(
    SIRE_STEPS.map(() => ({ status: "pending" }))
  );
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    if (!isProcessing) return;

    if (currentStep >= SIRE_STEPS.length) {
      setIsProcessing(false);
      setTimeout(onComplete, 1500);
      return;
    }

    // Set current step to running
    setStepsState(prev => {
      const next = [...prev];
      next[currentStep].status = "running";
      return next;
    });

    // Simulate processing time for each step (between 1.5s and 3s)
    const processingTime = 1500 + Math.random() * 1500;
    
    const timer = setTimeout(() => {
      // Mark as done and move to next
      setStepsState(prev => {
        const next = [...prev];
        next[currentStep].status = "done";
        return next;
      });
      setCurrentStep(prev => prev + 1);
    }, processingTime);

    return () => clearTimeout(timer);
  }, [currentStep, isProcessing, onComplete]);

  // Calculate progress percentage
  const progress = Math.round((currentStep / (SIRE_STEPS.length - 1)) * 100);
  const displayProgress = Math.min(progress, 100);

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden rounded-xl border border-border/40 shadow-sm">
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="p-6 border-b border-border/40 flex items-center justify-between z-10 bg-background/50 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-red-500/10 flex items-center justify-center">
            <ShieldCheck className="h-6 w-6 text-red-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Registro Oficial SIRE</h2>
            <p className="text-sm text-muted-foreground">Migración Colombia — Sistema de Información de Registro Electrónico</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onCancel} disabled={currentStep > 0 && currentStep < SIRE_STEPS.length}>
          Cancelar
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 p-8 z-10 overflow-y-auto">
        
        {/* Progress Bar */}
        <div className="max-w-2xl mx-auto mb-10">
          <div className="flex justify-between text-[12px] font-medium text-muted-foreground mb-2">
            <span>Progreso de validación y registro</span>
            <span className="text-foreground">{displayProgress}%</span>
          </div>
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-red-500 transition-all duration-500 ease-in-out rounded-full"
              style={{ width: `${displayProgress}%` }}
            />
          </div>
        </div>

        {/* Steps List */}
        <div className="max-w-2xl mx-auto space-y-6">
          {SIRE_STEPS.map((step, idx) => {
            const status = stepsState[idx].status;
            const isDone = status === "done";
            const isRunning = status === "running";
            const isPending = status === "pending";
            
            return (
              <div 
                key={step.id} 
                className={`flex gap-4 p-4 rounded-xl transition-all duration-300 ${
                  isRunning ? "bg-muted/50 border border-border/50 scale-[1.02] shadow-sm" : 
                  isDone ? "opacity-70" : 
                  "opacity-40"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="h-6 w-6 text-emerald-500" />
                  ) : isRunning ? (
                    <Loader2 className="h-6 w-6 text-red-500 animate-spin" />
                  ) : status === "error" ? (
                    <XCircle className="h-6 w-6 text-destructive" />
                  ) : (
                    <Circle className="h-6 w-6 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-1.5 flex-1">
                  <h3 className={`font-semibold ${isRunning ? "text-red-500" : "text-foreground"}`}>
                    Paso {step.id}: {step.label}
                  </h3>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">
                    {step.description}
                  </p>
                  
                  {/* "Behind the scenes" hint for the user who knows (invisible to regular user ideally, but shown here for UI richness) */}
                  {isRunning && (
                    <div className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground/60 font-mono">
                      Ejecutando: {step.internalAction}...
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
