export interface Room {
  id: string;
  name: string;
  type: "single" | "double" | "suite" | "deluxe";
  floor: number;
}

export interface MealPlan {
  breakfast: boolean;
  lunch: boolean;
  dinner: boolean;
}

export interface AdditionalGuest {
  firstName: string;
  lastName: string;
  docType: "dni" | "passport" | "cedula";
  docNumber: string;
  country?: string;
  birthDate?: string;
  gender?: string;
  phone?: string;
  email?: string;
  address?: string;
  docImages?: string[];
}

export interface VehicleInfo {
  plate: string;
  brand: string;
  color: string;
  type: "car" | "motorcycle" | "van" | "other";
}

export interface Payment {
  id: string;
  amount: number;
  method: "cash" | "card" | "transfer";
  date: Date;
  reference?: string;
  receiptImage?: string;
}

export interface RoomCharge {
  id: string;
  concept: string;
  quantity: number;
  unitPrice: number;
  date: Date;
}

export interface Reservation {
  id: string;
  roomId: string;
  guestName: string;
  checkIn: Date;
  checkOut: Date;
  status: "confirmed" | "pending" | "checked-in" | "checked-out" | "canceled";
  country?: string;
  adults: number;
  children: number;
  pets: number;
  vehicles: number;
  meals: MealPlan;
  notes?: string;
  additionalGuests?: AdditionalGuest[];
  vehicleInfo?: VehicleInfo[];
  payments?: Payment[];
  roomCharges?: RoomCharge[];
  totalCost?: number;
}

export const ROOM_TYPE_LABELS: Record<Room["type"], string> = {
  single: "Individual",
  double: "Doble",
  suite: "Suite",
  deluxe: "Deluxe",
};

export const STATUS_COLORS: Record<Reservation["status"], string> = {
  confirmed: "bg-green-500/20 border-green-500/30 text-green-700 dark:text-green-400",
  pending: "bg-amber-500/20 border-amber-500/30 text-amber-700 dark:text-amber-400",
  "checked-in": "bg-blue-500/20 border-blue-500/30 text-blue-700 dark:text-blue-400",
  "checked-out": "bg-muted-foreground/20 border-muted-foreground/30 text-muted-foreground",
  canceled: "bg-gray-500/10 border-gray-500/20 text-gray-500 opacity-60",
};

export const STATUS_LABELS: Record<Reservation["status"], string> = {
  confirmed: "Confirmada",
  pending: "Pendiente",
  "checked-in": "Check-in",
  "checked-out": "Check-out",
  canceled: "Cancelada",
};

export const COUNTRIES = [
  "Argentina", "Bolivia", "Brasil", "Chile", "Colombia", "Costa Rica",
  "Cuba", "Ecuador", "El Salvador", "España", "Estados Unidos",
  "Guatemala", "Honduras", "México", "Nicaragua", "Panamá",
  "Paraguay", "Perú", "Puerto Rico", "Rep. Dominicana", "Uruguay", "Venezuela",
];

export const VEHICLE_TYPES: Record<VehicleInfo["type"], string> = {
  car: "Automóvil",
  motorcycle: "Motocicleta",
  van: "Camioneta",
  other: "Otro",
};
