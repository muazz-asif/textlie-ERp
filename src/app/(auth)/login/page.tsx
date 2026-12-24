import Link from "next/link";
import { signInAction } from "@/features/auth/actions";
import { ActionForm } from "@/components/shared/action-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Sign in</CardTitle>
          <CardDescription>Access your textile ERP workspace.</CardDescription>
        </CardHeader>
        <CardContent>
          <ActionForm action={signInAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" defaultValue="owner@demo.local" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" defaultValue="demo1234" required />
            </div>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </ActionForm>
          <p className="mt-4 text-center text-sm text-[var(--muted-foreground)]">
            No account?{" "}
            <Link href="/signup" className="text-[var(--secondary)] underline-offset-4 hover:underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
