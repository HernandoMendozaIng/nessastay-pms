// ============================================================
// NessaStay PMS — Report Help Panel
// ============================================================
import { ScrollArea } from "@/components/ui/scroll-area";
import { ReportDefinition } from "@/lib/types/reports";
import { Info, HelpCircle, UserCheck, Clock, AlertTriangle, Lightbulb } from "lucide-react";

interface ReportHelpProps {
  report: ReportDefinition;
}

export function ReportHelpPanel({ report }: ReportHelpProps) {
  return (
    <ScrollArea className="h-full pr-4 pb-12">
      <div className="space-y-8 max-w-3xl mx-auto py-6">
        
        {/* Header Description */}
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-5 flex gap-4">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Info className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold mb-2">¿Qué es este informe?</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {report.help.purpose}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* When to use */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <h3 className="font-semibold text-[14px]">¿Cuándo usarlo?</h3>
            </div>
            <p className="text-[13px] text-muted-foreground leading-relaxed bg-muted/30 p-3 rounded-lg border border-border/50">
              {report.help.whenToUse}
            </p>
            <div className="mt-2 text-[12px] font-medium flex items-center gap-2">
              <span className="text-muted-foreground">Frecuencia recomendada:</span>
              <span className="bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full">{report.help.recommendedFrequency}</span>
            </div>
          </div>

          {/* Roles */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-emerald-500" />
              <h3 className="font-semibold text-[14px]">Perfiles de Usuario</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {report.help.roles.map(role => (
                <span key={role} className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[12px] px-2.5 py-1 rounded-md font-medium border border-emerald-500/20">
                  {role}
                </span>
              ))}
            </div>
            <p className="text-[12px] text-muted-foreground mt-2">
              Usuarios con estos perfiles tienen acceso a la generación y análisis de este informe.
            </p>
          </div>
        </div>

        {/* Use Cases */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-border/50 pb-2">
            <Lightbulb className="h-4 w-4 text-amber-500" />
            <h3 className="font-semibold text-[15px]">Casos de Uso Prácticos</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {report.help.useCases.map((useCase, idx) => (
              <div key={idx} className="flex gap-3 bg-muted/20 p-3 rounded-lg border border-border/40">
                <div className="h-6 w-6 rounded-full bg-background flex items-center justify-center shrink-0 border border-border/60 text-[11px] font-bold text-muted-foreground">
                  {idx + 1}
                </div>
                <p className="text-[13px] text-foreground leading-relaxed">
                  {useCase}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Alert Points */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 border-b border-destructive/20 pb-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <h3 className="font-semibold text-[15px] text-destructive">Puntos de Alerta</h3>
          </div>
          <p className="text-[13px] text-muted-foreground">
            Preste especial atención a las siguientes situaciones al analizar este informe, ya que podrían indicar problemas operativos o financieros:
          </p>
          <ul className="space-y-2 mt-3">
            {report.help.alertPoints.map((alert, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-destructive mt-1.5 shrink-0" />
                <span className="text-[13px] leading-relaxed text-foreground">{alert}</span>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Support Footer */}
        <div className="mt-12 pt-6 border-t border-border/40 text-center">
          <div className="inline-flex items-center justify-center gap-2 bg-muted/50 px-4 py-2 rounded-full border border-border/50">
            <HelpCircle className="h-4 w-4 text-muted-foreground" />
            <span className="text-[12px] text-muted-foreground">¿Necesita más ayuda? Consulte el manual de usuario o contacte a soporte.</span>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
}
