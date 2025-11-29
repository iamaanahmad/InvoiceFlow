import type { Client, Invoice, LineItem } from '@/lib/types';
import { format } from 'date-fns';

let clients: Client[] = [
  { id: '1', name: 'Innovate Corp', email: 'contact@innovatecorp.com', address: '123 Tech Street, Silicon Valley, CA' },
  { id: '2', name: 'Quantum Solutions', email: 'info@quantumsol.com', address: '456 Future Ave, New York, NY' },
  { id: '3', name: 'Synergy Group', email: 'hello@synergy.io', address: '789 Business Blvd, Chicago, IL' },
];

let invoices: Invoice[] = [
  {
    id: 'inv-001',
    invoiceNumber: '2024-001',
    client: clients[0],
    issueDate: '2024-07-15',
    dueDate: '2024-08-14',
    lineItems: [
      { id: 'li-1', description: 'Web Development Services', quantity: 1, unitPrice: 5000 },
      { id: 'li-2', description: 'Monthly Hosting', quantity: 1, unitPrice: 100 },
    ],
    taxRate: 8,
    discount: 200,
    status: 'paid',
  },
  {
    id: 'inv-002',
    invoiceNumber: '2024-002',
    client: clients[1],
    issueDate: '2024-07-20',
    dueDate: '2024-08-19',
    lineItems: [
      { id: 'li-3', description: 'Quantum Computing Consultation', quantity: 10, unitPrice: 1000 },
    ],
    taxRate: 0,
    discount: 0,
    status: 'unpaid',
  },
  {
    id: 'inv-003',
    invoiceNumber: '2024-003',
    client: clients[2],
    issueDate: '2024-06-01',
    dueDate: '2024-06-30',
    lineItems: [
      { id: 'li-4', description: 'Brand Strategy Workshop', quantity: 1, unitPrice: 3500 },
      { id: 'li-5', description: 'Logo Design Package', quantity: 1, unitPrice: 2500 },
    ],
    taxRate: 5,
    discount: 500,
    status: 'overdue',
  },
  {
    id: 'inv-004',
    invoiceNumber: '2024-004',
    client: clients[0],
    issueDate: '2024-07-25',
    dueDate: '2024-08-24',
    lineItems: [
      { id: 'li-6', description: 'UI/UX Design Mockups', quantity: 20, unitPrice: 150 },
    ],
    taxRate: 8,
    discount: 0,
    status: 'unpaid',
  },
];

// Simulate database operations

export async function getInvoices() {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  return invoices;
}

export async function getInvoiceById(id: string) {
  await new Promise(resolve => setTimeout(resolve, 300));
  return invoices.find(inv => inv.id === id);
}

export async function getClients() {
  await new Promise(resolve => setTimeout(resolve, 200));
  return clients;
}

export async function getClientById(id: string) {
  await new Promise(resolve => setTimeout(resolve, 100));
  return clients.find(c => c.id === id);
}

export async function createInvoice(data: Omit<Invoice, 'id' | 'invoiceNumber'>) {
  await new Promise(resolve => setTimeout(resolve, 500));
  const newInvoiceNumber = `2024-${(invoices.length + 1).toString().padStart(3, '0')}`;
  const newInvoice: Invoice = {
    id: `inv-${(Math.random() * 1000).toFixed(0)}`,
    invoiceNumber: newInvoiceNumber,
    ...data
  };
  invoices.unshift(newInvoice);
  return newInvoice;
}

export async function updateInvoice(id: string, data: Partial<Invoice>) {
  await new Promise(resolve => setTimeout(resolve, 500));
  const index = invoices.findIndex(inv => inv.id === id);
  if (index !== -1) {
    invoices[index] = { ...invoices[index], ...data };
    return invoices[index];
  }
  return null;
}

export async function deleteInvoice(id: string) {
  await new Promise(resolve => setTimeout(resolve, 500));
  invoices = invoices.filter(inv => inv.id !== id);
  return { success: true };
}

export async function getPastInvoiceItems(): Promise<{description: string, amount: number}[]> {
  await new Promise(resolve => setTimeout(resolve, 100));
  const allItems = invoices.flatMap(inv => inv.lineItems);
  // Return unique items by description
  const uniqueItems = Array.from(new Map(allItems.map(item => [item.description, { description: item.description, amount: item.unitPrice }])).values());
  return uniqueItems;
}
