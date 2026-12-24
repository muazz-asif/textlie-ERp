import { updateCompanySettingsAction } from "@/features/demo/actions";
import { ActionForm } from "@/components/shared/action-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getDemoStore } from "@/lib/demo/store";

export default async function CompanySettingsPage() {
  const store = getDemoStore();
  const c = store.company;
  return (
    <div>
      <PageHeader title="Company settings" description="Profile, costing method, negative-stock policy, textile modules." />
      <Card className="max-w-3xl">
        <CardHeader><CardTitle>Profile</CardTitle></CardHeader>
        <CardContent>
          <ActionForm action={updateCompanySettingsAction} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1 sm:col-span-2"><Label>Legal name</Label><Input name="legalName" defaultValue={c.legalName} /></div>
            <div className="space-y-1 sm:col-span-2"><Label>Display name</Label><Input name="displayName" defaultValue={c.displayName} /></div>
            <div className="space-y-1"><Label>Phone</Label><Input name="phone" defaultValue={c.phone || ""} /></div>
            <div className="space-y-1"><Label>Email</Label><Input name="email" type="email" defaultValue={c.email || ""} /></div>
            <div className="space-y-1 sm:col-span-2"><Label>Address</Label><Input name="address" defaultValue={c.address || ""} /></div>
            <div className="space-y-1">
              <Label>Costing method</Label>
              <select name="costingMethod" defaultValue={c.costingMethod} className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--card)] px-3 text-sm">
                <option value="weighted_average">Weighted average</option>
                <option value="fifo">FIFO (configurable)</option>
                <option value="standard">Standard cost (configurable)</option>
              </select>
            </div>
            <label className="flex items-center gap-2 self-end text-sm">
              <input type="checkbox" name="allowNegativeStock" defaultChecked={c.allowNegativeStock} />
              Allow negative stock
            </label>
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm font-medium">Enabled textile modules</p>
              <div className="flex flex-wrap gap-3">
                {Object.entries(c.enabledModules).map(([key, on]) => (
                  <label key={key} className="flex items-center gap-2 text-sm capitalize">
                    <input type="checkbox" name={`module_${key}`} defaultChecked={on} />
                    {key}
                  </label>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit">Save settings</Button>
            </div>
          </ActionForm>
        </CardContent>
      </Card>
    </div>
  );
}
