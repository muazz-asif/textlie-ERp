import { formatInTimeZone } from "date-fns-tz";

const DEFAULT_CURRENCY = "PKR";
const DEFAULT_TZ = "Asia/Karachi";

export function formatMoney(
  amount: number | string,
  currency: string = DEFAULT_CURRENCY,
  locale = "en-PK",
): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  if (Number.isNaN(value)) return "—";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatQty(qty: number | string, fractionDigits = 3): string {
  const value = typeof qty === "string" ? Number(qty) : qty;
  if (Number.isNaN(value)) return "—";
  return new Intl.NumberFormat("en-PK", {
    minimumFractionDigits: 0,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatDatePK(
  date: Date | string,
  timezone: string = DEFAULT_TZ,
  pattern = "dd MMM yyyy",
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return formatInTimeZone(d, timezone, pattern);
}

export function decimalEqual(a: number, b: number, epsilon = 0.005): boolean {
  return Math.abs(a - b) < epsilon;
}
