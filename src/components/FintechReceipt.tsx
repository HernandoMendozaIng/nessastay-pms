import React from "react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { CheckCircle2, Download, Send } from "lucide-react";
import { BillingCycle, BILLING_CYCLE_LABELS } from "@/lib/services/pricing-engine";

interface InvoiceItem {
  concept: string;
  subtotal: number;
}

interface FintechReceiptProps {
  invoiceNumber: string;
  cufe?: string;
  fiscalName: string;
  fiscalNit: string;
  fiscalEmail: string;
  items: InvoiceItem[];
  subtotal: number;
  discountAmount?: number;
  customDiscountAmount?: number;
  customDiscountPercent?: number;
  total: number;
  billingCycle: BillingCycle;
  billingMonths: number;
  status: "Pagado" | "Pendiente de Pago";
  onAcknowledge: () => void;
}

export const FintechReceipt: React.FC<FintechReceiptProps> = ({
  invoiceNumber,
  fiscalName,
  fiscalNit,
  fiscalEmail,
  items,
  subtotal,
  discountAmount = 0,
  customDiscountAmount = 0,
  customDiscountPercent = 0,
  total,
  billingCycle,
  billingMonths,
  status,
  onAcknowledge
}) => {
  const handleSendEmail = () => {
    toast.success(`Factura electrónica enviada a ${fiscalEmail}`, {
      description: "El cliente recibirá un XML y PDF adjuntos interactivos en breve."
    });
  };

  // En Colombia la FE usa el CUFE (Código Único de Factura Electrónica)
  const simulatedCufe = cufe || Array.from({length: 40}, () => Math.random().toString(16).charAt(3)).join('');
  
  // El código QR debe apuntar a la consulta de validación de la DIAN mediante el CUFE
  const qrData = `https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${simulatedCufe}`;

  return (
    <div className="bg-background rounded-xl overflow-hidden shadow-2xl border border-border/40 max-w-md w-full mx-auto relative font-sans">
      {/* Header section */}
      <div className="bg-gradient-to-br from-zinc-900 to-black text-white p-6 pb-8 relative overflow-hidden dark:from-zinc-900 dark:to-zinc-950">
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-primary/20 blur-2xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-24 h-24 rounded-full bg-blue-500/20 blur-2xl pointer-events-none"></div>
        
        <div className="flex justify-between items-start mb-6 relative z-10">
          <div>
            <h2 className="text-[20px] font-bold tracking-tight text-white flex items-center gap-2">
              <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
                <span className="text-[12px] font-black text-primary-foreground">N</span>
              </div>
              NessaStay
            </h2>
          </div>
          <div className="text-right">
            <p className="text-[8px] uppercase tracking-widest text-zinc-400 font-semibold mb-0.5">Factura Electrónica de Venta</p>
            <p className="text-[14px] font-mono font-medium tracking-tight text-zinc-100">N° {invoiceNumber}</p>
          </div>
        </div>

        <div className="relative z-10 text-center mb-2 mt-4">
          <p className="text-[13px] text-zinc-400 mb-1">Total a Pagar</p>
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-[18px] font-medium text-zinc-400">$</span>
            <span className="text-[36px] font-bold tracking-tight text-white leading-none">
              {total.toLocaleString("es-CO")}
            </span>
          </div>
        </div>
      </div>

      {/* Body section */}
      <div className="px-6 py-6 bg-card">
        <div className="mb-6 flex justify-between items-center bg-muted/40 p-3 rounded-xl border border-border/50">
          <div>
            <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-0.5">Cliente</p>
            <p className="text-[13px] font-semibold">{fiscalName}</p>
            <p className="text-[11px] text-muted-foreground">NIT: {fiscalNit}</p>
          </div>
          <div className="text-right">
             <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                status === "Pagado" ? "bg-green-500/10 text-green-600" : "bg-amber-500/10 text-amber-600"
             }`}>
                {status === "Pagado" ? <CheckCircle2 className="h-3.5 w-3.5" /> : (
                  <span className="relative flex h-2 w-2 mr-0.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                  </span>
                )}
                {status}
             </div>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="text-[12px]">
            <p className="text-muted-foreground mb-2 text-[10px] uppercase font-semibold tracking-wider">Conceptos</p>
            {items.map((item, i) => (
              <div key={i} className="flex justify-between items-center py-2 border-b border-border/30 last:border-0">
                <span className="text-foreground/80">{item.concept}</span>
                <span className="font-medium">${item.subtotal.toLocaleString("es-CO")}</span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 pt-2 flex flex-col items-end text-[12px] pb-4 border-b border-border/50">
             <div className="flex justify-between w-full max-w-[200px]">
                <span className="text-muted-foreground text-right w-full pr-4">Subtotal:</span>
                <span className="font-medium text-right w-[90px]">${subtotal.toLocaleString("es-CO")}</span>
             </div>
             {discountAmount > 0 && (
                <div className="flex justify-between w-full max-w-[200px] text-green-600">
                  <span className="text-right w-full pr-4">Desc. ciclo:</span>
                  <span className="font-medium text-right w-[90px]">-${discountAmount.toLocaleString("es-CO")}</span>
                </div>
             )}
             {customDiscountAmount > 0 && (
                <div className="flex justify-between w-full max-w-[200px] text-orange-500">
                  <span className="text-right w-full pr-4">Bono (-{customDiscountPercent}%):</span>
                  <span className="font-medium text-right w-[90px]">-${customDiscountAmount.toLocaleString("es-CO")}</span>
                </div>
             )}
          </div>
        </div>

        {/* Cero Papel / QR Section / DIAN */}
        <div className="flex flex-col items-center bg-primary/5 rounded-2xl p-5 border border-primary/10">
          <p className="text-[12px] font-semibold text-primary mb-3 text-center">
            Escanea tu factura (DIAN)
          </p>
          <div className="bg-white p-2.5 rounded-xl shadow-sm mb-3">
            <QRCodeSVG value={qrData} size={110} level="H" includeMargin={false} />
          </div>
          <div className="w-full text-center space-y-1 mb-4">
            <p className="text-[9px] text-muted-foreground font-mono break-all leading-tight">
              <span className="font-semibold block">CUFE:</span>
              {simulatedCufe}
            </p>
            <p className="text-[9px] text-muted-foreground mt-2">
              Representación Gráfica de Factura Electrónica. Generado por PT NessaStay S.A.S.
            </p>
          </div>

          <div className="w-full relative mt-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border/50"></div>
            </div>
            <div className="relative flex justify-center text-[10px]">
              <span className="bg-[#fbfcff] dark:bg-[#0c0e12] px-2 text-muted-foreground">O envíalo por correo</span>
            </div>
          </div>
          
          <div className="w-full flex gap-2 mt-4">
            <Input 
              type="email" 
              defaultValue={fiscalEmail} 
              className="h-8 text-[11px] bg-background" 
              placeholder="correo@ejemplo.com"
            />
            <Button size="sm" className="h-8 px-3 text-[11px] gap-1.5 shrink-0" onClick={handleSendEmail}>
              <Send className="h-3 w-3" /> Enviar
            </Button>
          </div>
        </div>
      </div>

      <div className="p-4 bg-muted/40 border-t border-border/50">
        <Button className="w-full" variant="outline" onClick={onAcknowledge}>
          Cerrar
        </Button>
      </div>
    </div>
  );
};
