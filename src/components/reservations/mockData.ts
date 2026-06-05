import { Room, Reservation } from "./types";
import { addDays, startOfToday } from "date-fns";

const today = startOfToday();

export const MOCK_ROOMS: Room[] = [
  { id: "r1", name: "101", type: "single", floor: 1 },
  { id: "r2", name: "102", type: "single", floor: 1 },
  { id: "r3", name: "103", type: "double", floor: 1 },
  { id: "r4", name: "201", type: "double", floor: 2 },
  { id: "r5", name: "202", type: "double", floor: 2 },
  { id: "r6", name: "203", type: "suite", floor: 2 },
  { id: "r7", name: "301", type: "suite", floor: 3 },
  { id: "r8", name: "302", type: "deluxe", floor: 3 },
  { id: "r9", name: "303", type: "deluxe", floor: 3 },
  { id: "r10", name: "401", type: "deluxe", floor: 4 },
];

export const MOCK_RESERVATIONS: Reservation[] = [
  {
    id: "res1", roomId: "r1", guestName: "María García",
    checkIn: addDays(today, -2), checkOut: addDays(today, 3),
    status: "checked-in", country: "España", adults: 1, children: 0, pets: 0, vehicles: 0,
    meals: { breakfast: true, lunch: true, dinner: true },
  },
  {
    id: "res2", roomId: "r3", guestName: "Carlos López",
    checkIn: addDays(today, 1), checkOut: addDays(today, 5),
    status: "confirmed", country: "México", adults: 2, children: 1, pets: 0, vehicles: 1,
    meals: { breakfast: true, lunch: false, dinner: true },
  },
  {
    id: "res3", roomId: "r4", guestName: "Ana Martínez",
    checkIn: addDays(today, -1), checkOut: addDays(today, 2),
    status: "checked-in", country: "Colombia", adults: 2, children: 0, pets: 1, vehicles: 0,
    meals: { breakfast: false, lunch: false, dinner: false },
  },
  {
    id: "res4", roomId: "r6", guestName: "Pedro Sánchez",
    checkIn: addDays(today, 3), checkOut: addDays(today, 7),
    status: "pending", country: "Argentina", adults: 2, children: 2, pets: 0, vehicles: 1,
    meals: { breakfast: true, lunch: true, dinner: true },
  },
  {
    id: "res5", roomId: "r8", guestName: "Laura Fernández",
    checkIn: addDays(today, -4), checkOut: addDays(today, -1),
    status: "checked-out", country: "Chile", adults: 1, children: 0, pets: 0, vehicles: 1,
    meals: { breakfast: false, lunch: false, dinner: false },
  },
  {
    id: "res6", roomId: "r5", guestName: "Roberto Díaz",
    checkIn: addDays(today, 0), checkOut: addDays(today, 4),
    status: "confirmed", country: "Perú", adults: 2, children: 0, pets: 0, vehicles: 0,
    meals: { breakfast: true, lunch: false, dinner: false },
  },
  {
    id: "res7", roomId: "r7", guestName: "Isabel Torres",
    checkIn: addDays(today, 5), checkOut: addDays(today, 9),
    status: "pending", country: "Ecuador", adults: 1, children: 1, pets: 1, vehicles: 0,
    meals: { breakfast: false, lunch: false, dinner: false },
  },
  {
    id: "res8", roomId: "r2", guestName: "Fernando Ruiz",
    checkIn: addDays(today, 2), checkOut: addDays(today, 6),
    status: "confirmed", country: "Estados Unidos", adults: 2, children: 0, pets: 0, vehicles: 1,
    meals: { breakfast: true, lunch: true, dinner: false },
  },
  {
    id: "res9", roomId: "r9", guestName: "Carmen Vega",
    checkIn: addDays(today, -3), checkOut: addDays(today, 1),
    status: "checked-in", country: "Venezuela", adults: 1, children: 2, pets: 0, vehicles: 0,
    meals: { breakfast: true, lunch: true, dinner: true },
  },
  {
    id: "res10", roomId: "r10", guestName: "Miguel Herrera",
    checkIn: addDays(today, 6), checkOut: addDays(today, 10),
    status: "pending", country: "Costa Rica", adults: 2, children: 0, pets: 2, vehicles: 1,
    meals: { breakfast: false, lunch: false, dinner: false },
  },
  {
    id: "res11", roomId: "r4", guestName: "Sofía Castro",
    checkIn: addDays(today, 8), checkOut: addDays(today, 12),
    status: "canceled", country: "Perú", adults: 1, children: 0, pets: 0, vehicles: 0,
    meals: { breakfast: true, lunch: false, dinner: false },
  },
];
