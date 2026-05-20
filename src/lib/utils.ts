import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

export function getInitial(name: string): string {
  return name.charAt(0).toUpperCase();
}

export function rankBadge(rank: number): string {
  if (rank === 1) return "🏆";
  if (rank === 2) return "🥈";
  if (rank === 3) return "🥉";
  return `#${rank}`;
}

/**
 * Convert ISO timestamp from DB to value yang bisa dipake di <input type="datetime-local">
 * Menampilkan local time (WIB) di input field
 */
export function toDatetimeLocalValue(isoString: string | Date): string {
  const d = typeof isoString === "string" ? new Date(isoString) : isoString;
  // Get WIB offset (UTC+7 = 7 hours)
  const wibOffset = 7 * 60; // minutes
  const localOffset = d.getTimezoneOffset(); // negative for east of UTC
  const wibTime = new Date(d.getTime() + (wibOffset + localOffset) * 60000);
  return wibTime.toISOString().slice(0, 16);
}

/**
 * Convert value dari <input type="datetime-local"> (yang dianggap WIB)
 * menjadi ISO string UTC untuk disimpan ke database
 */
export function fromDatetimeLocalValue(localValue: string): string {
  // localValue format: "2026-05-21T00:00" (interpreted as WIB)
  // Append timezone offset +07:00 to make it explicit
  const isoWithTz = `${localValue}:00+07:00`;
  return new Date(isoWithTz).toISOString();
}