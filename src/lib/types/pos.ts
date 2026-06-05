// ============================================================
// NessaStay PMS — POS (Point of Sale) Types
// ============================================================

export type MenuCategory = "bebidas" | "entradas" | "platos_fuertes" | "postres" | "bar" | "desayunos";

export const MENU_CATEGORY_LABELS: Record<MenuCategory, string> = {
  bebidas: "Bebidas",
  entradas: "Entradas",
  platos_fuertes: "Platos Fuertes",
  postres: "Postres",
  bar: "Bar & Cocteles",
  desayunos: "Desayunos",
};

export const MENU_CATEGORY_ICONS: Record<MenuCategory, string> = {
  bebidas: "🥤",
  entradas: "🥗",
  platos_fuertes: "🍽️",
  postres: "🍰",
  bar: "🍸",
  desayunos: "🍳",
};

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  taxRate: number; // e.g., 0.08 for 8% IVA
  available: boolean;
  description?: string;
}

export type POSPaymentMethod = "cash" | "card" | "transfer" | "room_charge";

export const PAYMENT_METHOD_LABELS: Record<POSPaymentMethod, string> = {
  cash: "Efectivo",
  card: "Tarjeta (Datáfono)",
  transfer: "Transferencia",
  room_charge: "Cargo a Habitación",
};

export type POSOrderType = "guest" | "walkin";
export type POSOrderStatus = "open" | "paid" | "cancelled";

export interface POSOrderItem {
  id: string;
  menuItemId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  total: number;
}

export interface POSOrder {
  id: string;
  propertyId: string;
  waiterId: string;
  type: POSOrderType;
  roomId?: string;
  guestName?: string;
  items: POSOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  paymentMethod: POSPaymentMethod;
  status: POSOrderStatus;
  dianInvoiceNumber?: string;
  createdAt: Date;
}
