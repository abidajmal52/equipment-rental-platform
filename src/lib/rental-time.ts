import type { Booking } from "@/lib/data";

const BANGLADESH_OFFSET = "+06:00";
const RETURN_GRACE_MS = 60 * 60 * 1000;

export function formatBangladeshDateTimeInput(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}T${value("hour")}:${value("minute")}`;
}

export function parseBangladeshDateTimeInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const timestamp = Date.parse(`${value}:00${BANGLADESH_OFFSET}`);
  return Number.isFinite(timestamp) ? new Date(timestamp) : null;
}

export function scheduledReturnAt(booking: Pick<Booking, "endDate" | "returnTime">) {
  if (!booking.endDate) return null;
  const match = (booking.returnTime ?? "5:00 PM").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hour += 12;
  const timestamp = Date.parse(`${booking.endDate}T${String(hour).padStart(2, "0")}:${match[2]}:00${BANGLADESH_OFFSET}`);
  return Number.isFinite(timestamp) ? new Date(timestamp) : null;
}

export function isReturnLate(booking: Pick<Booking, "endDate" | "returnTime">, returnedAt: string | Date) {
  const deadline = scheduledReturnAt(booking);
  const timestamp = typeof returnedAt === "string" ? Date.parse(returnedAt) : returnedAt.getTime();
  return deadline && Number.isFinite(timestamp) ? timestamp > deadline.getTime() + RETURN_GRACE_MS : null;
}

export function formatBangladeshDateTime(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  }).format(new Date(value));
}
