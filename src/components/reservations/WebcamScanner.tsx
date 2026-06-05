import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Expand, Camera } from "lucide-react";

interface WebcamScannerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCapture: (dataUrl: string) => void;
  title?: string;
  requiresTwoSided?: boolean;
}

export function WebcamScanner({ open, onOpenChange, onCapture, title = "Escanear Documento", requiresTwoSided = false }: WebcamScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"frontal" | "posterior">("frontal");

  useEffect(() => {
    if (open) {
      setError("");
      navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.error("Camera error:", err);
          setError("No se pudo acceder a la cámara. Revisa los permisos.");
        });
    } else {
      // Cleanup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      setStep("frontal");
    }
  }, [open]);

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        
        console.log(`[Módulo OCR] - Imagen ${step} capturada.`);
        onCapture(dataUrl);
        
        if (requiresTwoSided && step === "frontal") {
          setStep("posterior");
        } else {
          onOpenChange(false);
          setStep("frontal");
        }
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-[95vw] p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-2 border-b border-border/40">
          <DialogTitle className="text-[15px]">
            {title} {requiresTwoSided && (step === "frontal" ? "(Frontal)" : "(Posterior)")}
          </DialogTitle>
        </DialogHeader>
        
        <div className="relative bg-black min-h-[300px] flex items-center justify-center">
          {error ? (
            <div className="text-destructive text-[13px] px-6 text-center">{error}</div>
          ) : (
            <>
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className="w-full h-auto max-h-[60vh] object-contain"
              />
              {/* Reference guide overlay */}
              <div className="absolute inset-x-8 inset-y-12 border-2 border-white/40 rounded-xl rounded-tr-none border-dashed pointer-events-none" />
              <div className="absolute inset-x-8 inset-y-12 flex items-center justify-center pointer-events-none opacity-40">
                <Expand className="h-10 w-10 text-white" />
              </div>
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <DialogFooter className="p-4 bg-muted/20">
          <Button className="w-full gap-2 ios-pill" onClick={capture} disabled={!!error}>
            <Camera className="h-4 w-4" /> Tomar Foto
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
