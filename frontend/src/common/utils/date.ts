const DAY_MS = 86_400_000;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Whole calendar days from one date to another. */
export function daysBetween(from: string | Date, to: string | Date): number {
  return Math.round((startOfDay(new Date(to)).getTime() - startOfDay(new Date(from)).getTime()) / DAY_MS);
}

/** Local yyyy-mm-dd, as used by date inputs. */
export function dayKey(date: string | Date): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDay(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

/** "today", "yesterday" or "28 Nov" */
export function relativeDay(date: string | Date, now: Date): string {
  const days = daysBetween(date, now);
  return days === 0 ? "today" : days === 1 ? "yesterday" : days === -1 ? "tomorrow" : formatDay(date);
}
