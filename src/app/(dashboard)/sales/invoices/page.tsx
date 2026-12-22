import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDemoStore } from "@/lib/demo/store";
import { formatMoney } from "@/lib/formatting/money";

export default async function SalesInvoicesPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Sales invoices" description="Posted invoices from dispatch. Tax rates stay configurable — not hardcoded." />
      <Card>
        <CardHeader><CardTitle>Invoices</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-[var(--muted-foreground)]">
                <th className="py-2">Number</th>
                <th className="py-2">Customer</th>
                <th className="py-2">Date</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {store.salesInvoices.map((inv) => {
                const customer = store.customers.find((c) => c.id === inv.customerId);
                return (
                  <tr key={inv.id} className="border-b">
                    <td className="py-2 font-mono">{inv.invoiceNumber}</td>
                    <td className="py-2">{customer?.name}</td>
                    <td className="py-2">{inv.invoiceDate}</td>
                    <td className="py-2"><StatusBadge status={inv.status} /></td>
                    <td className="py-2 text-right">{formatMoney(inv.totalAmount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {store.salesInvoices.length === 0 ? (
            <p className="py-8 text-center text-sm text-[var(--muted-foreground)]">Dispatch a sales order to create an invoice.</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
