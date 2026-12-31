export type DocType = 'invoice' | 'quote';

export interface Party {
  name: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
}

export interface LineItem {
  description: string;
  quantity: number;
  rate: number;
}

export interface Invoice {
  docType: DocType;
  number: string;
  issueDate: string; // yyyy-mm-dd
  dueDate: string; // yyyy-mm-dd (quote: "valid until")
  currency: string;
  from: Party;
  to: Party;
  items: LineItem[];
  taxRate: number; // percent
  discount: number; // flat amount
  notes: string;
  logo: string | null; // data: URL (Pro)
  accent: string; // hex color (Pro)
}

export interface Totals {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
}

/** Inputs can be empty (null) or strings while typing; treat those as 0. */
export const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

export const lineAmount = (i: LineItem): number => num(i.quantity) * num(i.rate);

export function computeTotals(inv: Invoice): Totals {
  const subtotal = inv.items.reduce((s, i) => s + lineAmount(i), 0);
  const discount = Math.min(Math.max(num(inv.discount), 0), subtotal);
  const tax = ((subtotal - discount) * Math.max(num(inv.taxRate), 0)) / 100;
  return { subtotal, discount, tax, total: subtotal - discount + tax };
}

export const emptyParty = (): Party => ({ name: '', email: '', phone: '', address: '', taxId: '' });

/** Local date as yyyy-mm-dd, offset by `days`. */
export function isoDate(days = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-CA');
}

/** INV-0009 → INV-0010, Q7 → Q8, ABC → ABC-2 */
export function nextNumber(current: string): string {
  const m = current.match(/(\d+)(?!.*\d)/);
  if (!m || m.index === undefined) return current ? `${current}-2` : 'INV-0001';
  const next = String(Number(m[1]) + 1).padStart(m[1].length, '0');
  return current.slice(0, m.index) + next + current.slice(m.index + m[1].length);
}

export function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode). The app still works, it just won't remember.
  }
}
