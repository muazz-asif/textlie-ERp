import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { getAppSession } from "@/lib/auth/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getAppSession();
  if (!session) redirect("/login");
  if (!session.companyId && !session.demo) redirect("/onboarding");

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar companyName={session.companyName} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar session={session} title={session.companyName || "Textile ERP"} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
