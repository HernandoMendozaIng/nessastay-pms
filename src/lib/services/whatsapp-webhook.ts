// ============================================================
// NessaStay PMS — WhatsApp Webhook Mock Service
// ============================================================

import { Ticket, TICKET_PRIORITY_LABELS } from "@/lib/types/auth";

const SUPPORT_PHONE = "+57 3123456789";

/**
 * Simulates sending a WhatsApp alert to the support team
 * when a critical ticket is created.
 */
export function sendCriticalTicketAlert(ticket: Ticket, tenantName: string, propertyName: string): void {
  const message = `🚨 *ALERTA CRÍTICA — NessaStay PMS*\n\n` +
    `📋 *Ticket:* ${ticket.title}\n` +
    `🏨 *Hotel:* ${propertyName} (${tenantName})\n` +
    `⚠️ *Prioridad:* ${TICKET_PRIORITY_LABELS[ticket.priority]}\n` +
    `📝 *Descripción:* ${ticket.description}\n` +
    `📅 *Fecha:* ${ticket.createdAt.toLocaleString("es-CO")}\n` +
    `🆔 *ID:* ${ticket.id}`;

  console.log("═══════════════════════════════════════════════════════════");
  console.log("📲 WEBHOOK WHATSAPP — Enviando alerta de ticket crítico");
  console.log("═══════════════════════════════════════════════════════════");
  console.log(`📞 Destinatario: ${SUPPORT_PHONE}`);
  console.log(`📨 Mensaje:`);
  console.log(message);
  console.log("═══════════════════════════════════════════════════════════");
  console.log("✅ Alerta enviada exitosamente (mock)");
  console.log("═══════════════════════════════════════════════════════════");
}
