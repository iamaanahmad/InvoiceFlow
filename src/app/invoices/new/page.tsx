import { getClients, getPastInvoiceItems } from "@/lib/data";
import { PageHeader } from "@/components/page-header";
import { InvoiceForm } from "@/components/invoice/invoice-form";

export default async function NewInvoicePage() {
  const [clients, pastItems] = await Promise.all([
    getClients(),
    getPastInvoiceItems(),
  ]);

  return (
    <>
      <PageHeader title="Create Invoice" />
      <InvoiceForm clients={clients} pastItems={pastItems} />
    </>
  );
}
