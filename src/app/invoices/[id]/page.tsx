'use client';

import { useEffect, useState, useTransition } from 'react';
import { notFound, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getInvoiceById } from '@/lib/data';
import type { Invoice } from '@/lib/types';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { InvoiceStatusBadge } from '@/components/invoice/invoice-status-badge';
import {
  Edit,
  FileDown,
  Trash2,
  LoaderCircle,
  MoreVertical,
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { deleteInvoiceAction } from '@/app/actions';
import { toast } from '@/hooks/use-toast';
import { Logo } from '@/components/logo';

export default function InvoiceDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [invoice, setInvoice] = useState<Invoice | null | undefined>(
    undefined
  );
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    getInvoiceById(params.id).then(setInvoice);
  }, [params.id]);

  if (invoice === undefined) {
    return (
      <div className="flex justify-center items-center h-full">
        <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!invoice) {
    notFound();
  }

  const subtotal = invoice.lineItems.reduce(
    (acc, item) => acc + item.quantity * item.unitPrice,
    0
  );
  const taxAmount = subtotal * (invoice.taxRate / 100);
  const total = subtotal + taxAmount - invoice.discount;

  const handleDelete = () => {
    startTransition(async () => {
      await deleteInvoiceAction(invoice.id);
      toast({
        title: 'Invoice Deleted',
        description: 'The invoice has been successfully deleted.',
      });
      router.push('/');
    });
  };

  return (
    <div className="print-container">
      <PageHeader title={`Invoice ${invoice.invoiceNumber}`} className="no-print">
        <AlertDialog>
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href={`/invoices/${invoice.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" /> Edit
              </Link>
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <FileDown className="mr-2 h-4 w-4" /> Export PDF
            </Button>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" className="hidden sm:flex">
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </Button>
            </AlertDialogTrigger>
             <AlertDialogTrigger asChild>
                <Button variant="destructive" size="icon" className="sm:hidden">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
          </div>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete this
                invoice.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} disabled={isPending}>
                {isPending ? 'Deleting...' : 'Continue'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </PageHeader>

      <Card className="print-card print-bg-white print-text-black">
        <CardHeader className="grid grid-cols-2 gap-4 print-p-0">
          <div>
            <div className="mb-6"><Logo /></div>
            <h3 className="font-semibold">Billed To:</h3>
            <p>{invoice.client.name}</p>
            <p>{invoice.client.address}</p>
            <p>{invoice.client.email}</p>
          </div>
          <div className="text-right">
            <h1 className="text-4xl font-bold mb-2">INVOICE</h1>
            <p>
              <strong>Invoice #:</strong> {invoice.invoiceNumber}
            </p>
            <p>
              <strong>Issue Date:</strong> {formatDate(invoice.issueDate)}
            </p>
            <p>
              <strong>Due Date:</strong> {formatDate(invoice.dueDate)}
            </p>
            <div className="mt-4">
              <InvoiceStatusBadge status={invoice.status} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="mt-6 print-p-0">
          <Table className="print-border">
            <TableHeader>
              <TableRow className="print-bg-white">
                <TableHead className="print-text-black">Description</TableHead>
                <TableHead className="text-center print-text-black">Qty</TableHead>
                <TableHead className="text-right print-text-black">Unit Price</TableHead>
                <TableHead className="text-right print-text-black">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoice.lineItems.map((item) => (
                <TableRow key={item.id} className="print-bg-white">
                  <TableCell className="font-medium print-text-black">{item.description}</TableCell>
                  <TableCell className="text-center print-text-black">{item.quantity}</TableCell>
                  <TableCell className="text-right print-text-black">
                    {formatCurrency(item.unitPrice)}
                  </TableCell>
                  <TableCell className="text-right print-text-black">
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="mt-6 flex justify-end print-p-0">
          <div className="w-full max-w-sm space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span>Tax ({invoice.taxRate}%)</span>
              <span>{formatCurrency(taxAmount)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between">
                <span>Discount</span>
                <span>-{formatCurrency(invoice.discount)}</span>
              </div>
            )}
            <div className="h-px bg-border my-2" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
