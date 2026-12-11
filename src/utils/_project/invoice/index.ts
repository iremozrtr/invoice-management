import type { Invoice, InvoiceLine } from '../../../types/invoice.types';

export const lineTotal = (l: InvoiceLine): number =>
  (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0);

export const lineVat = (l: InvoiceLine): number =>
  (lineTotal(l) * (Number(l.vatRate) || 0)) / 100;

export const subtotalOf = (lines: InvoiceLine[]): number =>
  lines.reduce((s, l) => s + lineTotal(l), 0);

export const vatTotalOf = (lines: InvoiceLine[]): number =>
  lines.reduce((s, l) => s + lineVat(l), 0);

export const grandTotalOf = (lines: InvoiceLine[]): number =>
  subtotalOf(lines) + vatTotalOf(lines);

const currency = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  minimumFractionDigits: 2,
});
export const formatCurrency = (n: number): string => currency.format(n);

export const formatDate = (iso: string): string => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
};

export const todayISO = (): string => new Date().toISOString().slice(0, 10);

export const addDaysISO = (iso: string, days: number): string => {
  const d = new Date(iso);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const nextInvoiceNo = (invoices: Pick<Invoice, 'invoiceNo'>[]): string => {
  const year = new Date().getFullYear();
  const max = invoices.reduce((m, i) => {
    const n = parseInt(i.invoiceNo.split('-').pop() ?? '0', 10);
    return Number.isNaN(n) ? m : Math.max(m, n);
  }, 0);
  return `INV-${year}-${String(max + 1).padStart(4, '0')}`;
};
