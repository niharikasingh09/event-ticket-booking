import { ApiError } from '../api/client';

const LOCALE = 'en-IN';
const rupees = (fractionDigits: number) =>
  new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'INR', minimumFractionDigits: fractionDigits, maximumFractionDigits: 2 });
const wholeRupees = rupees(0);
const rupeesAndPaise = rupees(2);

/** ₹1,499 for whole amounts, ₹499.50 when there are paise. Digits are grouped the Indian way. */
export const formatPrice = (amount: number): string =>
  (Number.isInteger(amount) ? wholeRupees : rupeesAndPaise).format(amount);

export interface DateParts {
  weekday: string;
  day: string;
  month: string;
  time: string;
  /** e.g. "Sat, 19 Dec 2026, 8:00 pm" */
  full: string;
}

/** Splits an ISO timestamp into pieces for the ticket's date tile, in the viewer's time zone. */
export function formatDateParts(iso: string): DateParts {
  const date = new Date(iso);
  return {
    weekday: date.toLocaleDateString(LOCALE, { weekday: 'short' }),
    day: date.toLocaleDateString(LOCALE, { day: 'numeric' }),
    month: date.toLocaleDateString(LOCALE, { month: 'short' }),
    time: date.toLocaleTimeString(LOCALE, { hour: 'numeric', minute: '2-digit' }),
    full: date.toLocaleString(LOCALE, {
      weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit',
    }),
  };
}

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO instant -> value for `<input type="datetime-local">` (local time, no zone). */
export function toLocalInput(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** `datetime-local` value (interpreted in the viewer's zone) -> ISO instant for the API. */
export const fromLocalInput = (value: string): string => new Date(value).toISOString();

/** Keeps a requested ticket count within 1..max (never below 1, even when nothing is left). */
export function clampTickets(value: number, max: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.min(Math.floor(value), Math.max(1, max)));
}

/** A readable message for any thrown value, joining field-level validation messages when present. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (Array.isArray(error.details) && error.details.length > 0) {
      return (error.details as { message: string }[]).map((d) => d.message).join('. ');
    }
    return error.message;
  }
  return 'Something went wrong. Please try again.';
}
