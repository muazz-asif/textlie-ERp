import { onboardCompanyAction } from "@/features/auth/actions";
import { ActionForm } from "@/components/shared/action-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function OnboardingPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4 py-10">
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Company setup</CardTitle>
          <CardDescription>
            First-run profile for your mill. Defaults: PKR and Asia/Karachi.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ActionForm action={onboardCompanyAction} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="legalName">Legal name</Label>
              <Input id="legalName" name="legalName" required />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="displayName">Display name</Label>
              <Input id="displayName" name="displayName" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currencyCode">Currency</Label>
              <Input id="currencyCode" name="currencyCode" defaultValue="PKR" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Input id="timezone" name="timezone" defaultValue="Asia/Karachi" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="fiscalYearStartMonth">Fiscal year start month</Label>
              <Input id="fiscalYearStartMonth" name="fiscalYearStartMonth" type="number" min={1} max={12} defaultValue={7} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="email">Company email</Label>
              <Input id="email" name="email" type="email" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" name="address" />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" className="w-full">
                Create company
              </Button>
            </div>
          </ActionForm>
        </CardContent>
      </Card>
    </main>
  );
}
