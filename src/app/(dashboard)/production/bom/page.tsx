import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDemoStore } from "@/lib/demo/store";
import { formatQty } from "@/lib/formatting/money";

export default async function BomPage() {
  const store = getDemoStore();
  return (
    <div>
      <PageHeader title="Bills of materials" description="Recipes gated by enabled textile process modules." />
      <div className="grid gap-4">
        {store.boms.map((bom) => {
          const finished = store.items.find((i) => i.id === bom.finishedItemId);
          return (
            <Card key={bom.id}>
              <CardHeader>
                <CardTitle>{bom.code} — {bom.name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm">
                <p className="text-[var(--muted-foreground)]">
                  Output: {formatQty(bom.outputQty)} × {finished?.sku} · Stage: {bom.processStage || "general"}
                </p>
                <ul className="mt-3 list-inside list-disc">
                  {bom.lines.map((line) => {
                    const component = store.items.find((i) => i.id === line.componentItemId);
                    return (
                      <li key={line.id}>
                        {component?.sku}: {formatQty(line.quantity)} (+{line.scrapPct}% scrap)
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
