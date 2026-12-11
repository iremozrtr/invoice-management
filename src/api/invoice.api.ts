import { http } from './http';
import type {
  Customer, Invoice, InvoiceFormValues, NewCustomer, NewProduct, Product,
} from '../types/invoice.types';

export const invoiceApi = {
  list: () => http<Invoice[]>('/invoices?_sort=id&_order=desc'),
  get: (id: number) => http<Invoice>(`/invoices/${id}`),
  create: (v: InvoiceFormValues) =>
    http<Invoice>('/invoices', { method: 'POST', body: JSON.stringify(v) }),
  update: (id: number, v: InvoiceFormValues) =>
    http<Invoice>(`/invoices/${id}`, { method: 'PUT', body: JSON.stringify(v) }),
  remove: (id: number) => http<void>(`/invoices/${id}`, { method: 'DELETE' }),
};

export const customerApi = {
  list: () => http<Customer[]>('/customers?_sort=name'),
  create: (c: NewCustomer) =>
    http<Customer>('/customers', { method: 'POST', body: JSON.stringify(c) }),
};

export const productApi = {
  list: () => http<Product[]>('/products?_sort=name'),
  create: (p: NewProduct) =>
    http<Product>('/products', { method: 'POST', body: JSON.stringify(p) }),
};
