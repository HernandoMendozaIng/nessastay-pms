// ============================================================
// NessaStay PMS — Admin: Document Templates + Signature Mapper
// ============================================================

import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { GlassCard } from "@/components/GlassCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { useHotel } from "@/contexts/HotelContext";
import { DocumentTemplate, DocumentType, SignatureMapping } from "@/lib/types/auth";
import { PdfSignatureMapper } from "@/components/admin/PdfSignatureMapper";
import { FileText, Plus, Upload, Trash2, Check, MapPin, PenLine } from "lucide-react";
import { toast } from "sonner";

const DOC_TYPE_LABELS: Record<DocumentType, string> = {
  policy: "Política",
  regulation: "Reglamento",
  data_treatment: "Tratamiento de Datos",
};

const AdminDocuments = () => {
  const { session } = useAuth();
  const { acceptsPets, togglePets, setPetPolicyDoc, petPolicyDocUrl, dianInvoiceFormatUrl, setDianInvoiceFormatUrl } = useHotel();
  const propertyId = session?.property.id || "";

  const [documents, setDocuments] = useState<DocumentTemplate[]>([
    {
      id: "doc1",
      propertyId,
      title: "Política de Privacidad",
      fileUrl: "/docs/privacy.pdf",
      type: "policy",
      requiredAtCheckin: true,
      signatureMappings: [],
      createdAt: new Date("2026-01-15"),
    },
    {
      id: "doc2",
      propertyId,
      title: "Reglamento Interno del Hotel",
      fileUrl: "/docs/rules.pdf",
      type: "regulation",
      requiredAtCheckin: true,
      signatureMappings: [
        { id: "sig1", pageNumber: 3, x: 0.03, y: 0.55, width: 0.25, height: 0.06, label: "Firma Huésped (P3)" },
      ],
      createdAt: new Date("2026-01-15"),
    },
    {
      id: "doc3",
      propertyId,
      title: "Autorización de Tratamiento de Datos",
      fileUrl: "/docs/data.pdf",
      type: "data_treatment",
      requiredAtCheckin: true,
      signatureMappings: [],
      createdAt: new Date("2026-02-01"),
    },
  ]);

  const [showCreate, setShowCreate] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState<DocumentType>("policy");
  const [formRequired, setFormRequired] = useState(true);

  // Signature mapper state
  const [mapperOpen, setMapperOpen] = useState(false);
  const [mapperDocId, setMapperDocId] = useState<string>("");
  const mapperDoc = documents.find((d) => d.id === mapperDocId);

  const handleCreate = () => {
    if (!formTitle.trim()) {
      toast.error("Ingresa el título del documento");
      return;
    }
    const newDoc: DocumentTemplate = {
      id: `doc${Date.now()}`,
      propertyId,
      title: formTitle,
      fileUrl: `/docs/${formTitle.toLowerCase().replace(/\s+/g, "-")}.pdf`,
      type: formType,
      requiredAtCheckin: formRequired,
      signatureMappings: [],
      createdAt: new Date(),
    };
    setDocuments((prev) => [...prev, newDoc]);
    setShowCreate(false);
    setFormTitle("");
    toast.success("Documento creado. Ahora puedes configurar la zona de firma.");
  };

  const handleDelete = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    toast.success("Documento eliminado");
  };

  const toggleRequired = (id: string) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, requiredAtCheckin: !d.requiredAtCheckin } : d))
    );
  };

  const openSignatureMapper = (docId: string) => {
    setMapperDocId(docId);
    setMapperOpen(true);
  };

  const handleSaveMappings = (mappings: SignatureMapping[]) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === mapperDocId ? { ...d, signatureMappings: mappings } : d))
    );
    console.log("═══════════════════════════════════════════════════════════");
    console.log("📋 DOCUMENTS — Zonas de firma guardadas");
    console.log(`   Documento: ${mapperDoc?.title}`);
    console.log(`   Mappings: ${mappings.length}`);
    mappings.forEach((m, i) => {
      console.log(`   [${i + 1}] Página ${m.pageNumber}, X: ${(m.x * 100).toFixed(1)}%, Y: ${(m.y * 100).toFixed(1)}%`);
    });
    console.log("═══════════════════════════════════════════════════════════");
  };

  return (
    <div className="h-full w-full">
      <ScrollArea className="h-full pr-3">
        <div className="space-y-6 max-w-[1200px] mx-auto pb-10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Gestión Documental</h1>
              <p className="text-muted-foreground text-[13px] mt-0.5">
                Formatos PDF con mapeo visual de firma digital del huésped
              </p>
            </div>
            <Button onClick={() => setShowCreate(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Nuevo Documento
            </Button>
          </div>

          {/* Info card */}
          <GlassCard className="bg-indigo-500/5 border-indigo-500/20">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-[13px] font-medium">Mapeo Visual de Firma Digital</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Sube un documento, luego usa el botón <strong>"📍 Configurar Firma"</strong> para
                  seleccionar visualmente la zona exacta donde se estampará la firma del huésped durante el check-in.
                  Las coordenadas (X, Y, página) se guardan automáticamente.
                </p>
              </div>
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <GlassCard className="border-amber-500/20 bg-amber-500/5">
              <div className="flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[14px] font-semibold text-amber-600 dark:text-amber-500">Política de Mascotas (Pet Friendly)</h3>
                    <Switch checked={acceptsPets} onCheckedChange={togglePets} />
                  </div>
                  <p className="text-[11px] text-muted-foreground mb-4">
                    Al activar esta opción, las reservas solicitarán si el huésped viaja con mascotas, y se exigirá la firma del reglamento durante el check-in.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {petPolicyDocUrl && (
                     <p className="text-[10px] text-green-600 font-medium">✓ Reglamento cargado correctamente</p>
                  )}
                  <Button variant="outline" size="sm" className="w-full text-[11px] h-8 border-amber-500/30 text-amber-600 hover:bg-amber-500/10" onClick={() => {
                    toast.success("Simulando carga de documento PDF...");
                    setTimeout(() => setPetPolicyDoc("/docs/reglamento-mascotas.pdf"), 1000);
                  }}>
                    <Upload className="h-3 w-3 mr-1.5" />
                    Subir Reglamento PDF
                  </Button>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="border-blue-500/20 bg-blue-500/5">
              <div className="flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-[14px] font-semibold text-blue-600 dark:text-blue-500">Facturación DIAN (XML)</h3>
                  </div>
                  <p className="text-[11px] text-muted-foreground mb-4">
                    Personaliza la estructura XML de facturación electrónica. Si no subes una, se usará la estructura base del PMS.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {dianInvoiceFormatUrl && (
                     <p className="text-[10px] text-blue-600 font-medium">✓ Estructura XML personalizada activa</p>
                  )}
                  <Button variant="outline" size="sm" className="w-full text-[11px] h-8 border-blue-500/30 text-blue-600 hover:bg-blue-500/10" onClick={() => {
                    toast.success("Simulando carga de estructura XML...");
                    setTimeout(() => setDianInvoiceFormatUrl("/docs/custom-dian.xml"), 1000);
                  }}>
                    <Upload className="h-3 w-3 mr-1.5" />
                    Subir Plantilla XML DIAN
                  </Button>
                </div>
              </div>
            </GlassCard>
          </div>

          <div className="flex items-center justify-between mt-8 mb-4">
            <h2 className="text-[16px] font-semibold">Formatos y Plantillas de Firma</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {documents.map((doc) => (
              <GlassCard key={doc.id}>
                <div className="flex items-start gap-3">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-[14px] font-semibold">{doc.title}</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Tipo: {DOC_TYPE_LABELS[doc.type]}
                    </p>

                    {/* Signature mappings indicator */}
                    <div className="mt-2">
                      {doc.signatureMappings.length > 0 ? (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {doc.signatureMappings.map((m) => (
                            <span
                              key={m.id}
                              className="text-[9px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full font-medium"
                            >
                              ✍ P{m.pageNumber} ({(m.x * 100).toFixed(0)}%, {(m.y * 100).toFixed(0)}%)
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] text-amber-600 italic">
                          ⚠ Sin zona de firma configurada
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={doc.requiredAtCheckin}
                          onCheckedChange={() => toggleRequired(doc.id)}
                        />
                        <span className="text-[11px] text-muted-foreground">
                          {doc.requiredAtCheckin ? (
                            <span className="flex items-center gap-1 text-green-600">
                              <Check className="h-3 w-3" /> Requerido
                            </span>
                          ) : (
                            "Opcional"
                          )}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-[10px] gap-1 text-indigo-600 border-indigo-500/30 hover:bg-indigo-500/10"
                          onClick={() => openSignatureMapper(doc.id)}
                        >
                          <PenLine className="h-3 w-3" />
                          📍 Configurar Firma
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          onClick={() => handleDelete(doc.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>

          {documents.length === 0 && (
            <GlassCard>
              <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                <FileText className="h-10 w-10 mb-3 opacity-20" />
                <p className="text-[13px]">No hay documentos registrados</p>
              </div>
            </GlassCard>
          )}
        </div>
      </ScrollArea>

      {/* Create Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Nuevo Documento</DialogTitle>
            <DialogDescription>
              Sube un formato que el huésped deberá firmar digitalmente durante el check-in
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-3">
            <div className="space-y-1.5">
              <Label>Título del Documento</Label>
              <Input
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Ej. Consentimiento de menores"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={formType} onValueChange={(v) => setFormType(v as DocumentType)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="policy">Política</SelectItem>
                  <SelectItem value="regulation">Reglamento</SelectItem>
                  <SelectItem value="data_treatment">Tratamiento de Datos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Archivo PDF</Label>
              <div className="border-2 border-dashed border-border/60 rounded-xl p-6 text-center hover:bg-muted/30 transition-colors cursor-pointer">
                <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2" />
                <p className="text-[12px] text-muted-foreground">
                  Arrastra o haz clic para subir
                </p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Se usará un documento de demostración para configurar la zona de firma
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={formRequired} onCheckedChange={setFormRequired} />
              <Label className="text-[12px]">Requerido en Check-in</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate}>Crear Documento</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PDF Signature Mapper */}
      {mapperDoc && (
        <PdfSignatureMapper
          open={mapperOpen}
          onOpenChange={setMapperOpen}
          documentTitle={mapperDoc.title}
          existingMappings={mapperDoc.signatureMappings}
          onSaveMappings={handleSaveMappings}
        />
      )}
    </div>
  );
};

export default AdminDocuments;
