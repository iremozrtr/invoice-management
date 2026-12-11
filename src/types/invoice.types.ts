export enum Status {
  Draft = 'Draft',
  Approved = 'Approved',
  Cancelled = 'Cancelled',
}

export const STATUS_LABEL: Record<Status, string> = {
  [Status.Draft]: 'Draft',
  [Status.Approved]: 'Approved',
  [Status.Cancelled]: 'Cancelled',
};

export const STATUS_TONE: Record<Status, 'warn' | 'ok' | 'bad'> = {
  [Status.Draft]: 'warn',
  [Status.Approved]: 'ok',
  [Status.Cancelled]: 'bad',
};

export const VAT_RATES = [0, 1, 10, 20] as const;

export interface Customer {
  id: number;
  name: string;
  taxNo: string;
  email: string;
  phone: string;
  address: string;
}

export interface Product {
  id: number;
  code: string;
  name: string;
  price: number;
  vatRate: number;
}

export interface InvoiceLine {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  vatRate: number; 
}

export interface Invoice {
  id: number;
  invoiceNo: string;
  customerId: number;
  customerName: string;
  date: string;
  dueDate: string;
  status: Status;
  lineItems: InvoiceLine[];
}

export type InvoiceFormValues = Omit<Invoice, 'id'> & { id?: number };
export type NewCustomer = Omit<Customer, 'id'>;
export type NewProduct = Omit<Product, 'id'>;
