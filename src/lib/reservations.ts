/**
 * Reservation rules shared by the booking form (browser) and the server action,
 * so both validate a request the same way.
 */
import { hours, restaurant } from "./restaurant";

export const bookingRules = {
  minParty: 1,
  /** Larger groups are asked to call. */
  maxPartyOnline: 8,
  /** How far ahead guests can book: from today to the same date this many months later. */
  windowMonths: 2,
  slotMinutes: 30,
  /** Earliest bookable time today, counted from now. */
  leadMinutes: 60,
  maxNotesLength: 500,
} as const;

export const occasions = ["Birthday", "Anniversary", "Date night", "Business", "Celebration"] as const;

export type ReservationInput = {
  reference: string;
  partySize: number;
  date: string; // YYYY-MM-DD, Lagos calendar date
  time: string; // HH:MM, 24h Lagos time
  name: string;
  phone: string;
  email: string;
  occasion: string;
  notes: string;
};

export type FieldErrors = Partial<Record<keyof ReservationInput, string>>;

const pad = (n: number) => n.toString().padStart(2, "0");
const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const fromMinutes = (mins: number) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

/** Today's date (YYYY-MM-DD) and minutes since midnight, in Lagos. */
export function lagosToday(now: Date = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: restaurant.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

function parseDate(date: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const d = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date ? null : d;
}

function addDays(date: string, days: number): string {
  const d = parseDate(date)!;
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Same day-of-month `months` later, clamped to the end of shorter months (e.g. 31 Dec → 28 Feb). */
function addMonths(date: string, months: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}

/** The dates guests can choose from: today (Lagos) through the end of the booking window. */
export function bookableDates(now: Date = new Date()): string[] {
  const { date: today } = lagosToday(now);
  const last = addMonths(today, bookingRules.windowMonths);
  const dates: string[] = [];
  for (let d = today; d <= last; d = addDays(d, 1)) dates.push(d);
  return dates;
}

/** Available table times for a date, honouring opening hours and the lead time for today. */
export function timeSlots(date: string, now: Date = new Date()): string[] {
  const d = parseDate(date);
  if (!d) return [];
  const rule = hours.find((r) => r.days.includes(d.getUTCDay()));
  if (!rule) return [];

  const today = lagosToday(now);
  const earliest = date === today.date ? today.minutes + bookingRules.leadMinutes : 0;
  const slots: string[] = [];
  for (let m = toMinutes(rule.opens); m <= toMinutes(rule.lastSeating); m += bookingRules.slotMinutes) {
    if (m >= earliest) slots.push(fromMinutes(m));
  }
  return slots;
}

export function formatDateLong(date: string): string {
  const d = parseDate(date);
  if (!d) return date;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function formatDateParts(date: string): { weekday: string; day: string; month: string } {
  const d = parseDate(date)!;
  const f = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(d);
  return { weekday: f({ weekday: "short" }), day: f({ day: "numeric" }), month: f({ month: "short" }) };
}

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(m)} ${h >= 12 ? "PM" : "AM"}`;
}

/** Short, readable booking reference, e.g. WS-7KQ2M. */
export function createReference(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return `WS-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

const PHONE_RE = /^\+?[0-9][0-9\s-]{6,18}[0-9]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns field errors; an empty object means the request is valid. */
export function validateReservation(r: ReservationInput, now: Date = new Date()): FieldErrors {
  const errors: FieldErrors = {};

  if (!/^WS-[A-Z0-9]{5}$/.test(r.reference)) errors.reference = "Invalid reference.";
  if (!Number.isInteger(r.partySize) || r.partySize < bookingRules.minParty || r.partySize > bookingRules.maxPartyOnline) {
    errors.partySize = `Choose between ${bookingRules.minParty} and ${bookingRules.maxPartyOnline} guests.`;
  }
  if (!bookableDates(now).includes(r.date)) errors.date = `Choose a date within the next ${bookingRules.windowMonths} months.`;
  else if (!timeSlots(r.date, now).includes(r.time)) errors.time = "That time is no longer available. Choose another.";

  if (r.name.trim().length < 2) errors.name = "Enter your name.";
  else if (r.name.length > 80) errors.name = "Name is too long.";
  if (!PHONE_RE.test(r.phone.trim())) errors.phone = "Enter a valid phone number.";
  if (!r.email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(r.email.trim()) || r.email.length > 120) errors.email = "Enter a valid email address.";
  if (r.occasion && !(occasions as readonly string[]).includes(r.occasion)) errors.occasion = "Choose an occasion from the list.";
  if (r.notes.length > bookingRules.maxNotesLength) errors.notes = `Keep notes under ${bookingRules.maxNotesLength} characters.`;

  return errors;
}

/** Plain-text summary used for the WhatsApp message and the email body. */
export function reservationSummary(r: ReservationInput): string {
  const lines = [
    `Reference: ${r.reference}`,
    `Name: ${r.name.trim()}`,
    `Guests: ${r.partySize}`,
    `Date: ${formatDateLong(r.date)}`,
    `Time: ${formatTime(r.time)}`,
    `Phone: ${r.phone.trim()}`,
  ];
  if (r.email.trim()) lines.push(`Email: ${r.email.trim()}`);
  if (r.occasion) lines.push(`Occasion: ${r.occasion}`);
  if (r.notes.trim()) lines.push(`Notes: ${r.notes.trim()}`);
  return lines.join("\n");
}

export function whatsappUrl(r: ReservationInput): string {
  const text = `Hello ${restaurant.name}, I'd like to reserve a table.\n\n${reservationSummary(r)}`;
  return `https://wa.me/${restaurant.whatsapp}?text=${encodeURIComponent(text)}`;
}
