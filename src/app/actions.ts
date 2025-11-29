'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  createInvoice as dbCreateInvoice,
  updateInvoice as dbUpdateInvoice,
  deleteInvoice as dbDeleteInvoice,
} from '@/lib/data';
import type { Invoice } from '@/lib/types';

export async function createInvoiceAction(formData: Omit<Invoice, 'id' | 'invoiceNumber'>) {
  const newInvoice = await dbCreateInvoice(formData);
  revalidatePath('/');
  redirect(`/invoices/${newInvoice.id}`);
}

export async function updateInvoiceAction(id: string, formData: Partial<Invoice>) {
  await dbUpdateInvoice(id, formData);
  revalidatePath('/');
  revalidatePath(`/invoices/${id}`);
  redirect(`/invoices/${id}`);
}

export async function deleteInvoiceAction(id: string) {
  await dbDeleteInvoice(id);
  revalidatePath('/');
  redirect('/');
}
