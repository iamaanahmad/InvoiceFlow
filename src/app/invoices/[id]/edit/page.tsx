import { notFound } from "next/navigation";
import { getInvoiceById, getClients, getPastInvoiceItems } from "@/lib/data";
import { PageHeader } from "@/components/page-header";
import { InvoiceForm } from "@/components/invoice/invoice-form";

export default async function EditInvoicePage({
  params,
}: {
  params: { id: string };
}) {
  const [invoice, clients, pastItems] = await Promise.all([
    getInvoiceById(params.id),
    getClients(),
    getPastInvoiceItems(),
  ]);

  if (!invoice) {
    notFound();
  }

  return (
    <>
      <PageHeader title={`Edit Invoice ${invoice.invoiceNumber}`} />
      <InvoiceForm
        initialData={invoice}
        clients={clients}
        pastItems={pastItems}
      />
    </>
  );
}
