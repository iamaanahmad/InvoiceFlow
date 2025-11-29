export type InvoiceStatus = 'paid' | 'unpaid' | 'overdue' | 'partially-paid';

export type Client = {
  id: string;
  name: string;
  email: string;
  address: string;
};

export type LineItem = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  client: Client;
  issueDate: string;
  dueDate: string;
  lineItems: LineItem[];
  taxRate: number; // as a percentage, e.g., 8 for 8%
  discount: number; // as a fixed amount
  status: InvoiceStatus;
};
