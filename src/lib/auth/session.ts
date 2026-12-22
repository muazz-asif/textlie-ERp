import { cookies } from "next/headers";
import { isDemoMode } from "@/lib/supabase/env";
import { getDemoStore } from "@/lib/demo/store";
import { createClient } from "@/lib/supabase/server";

export type AppSession = {
  userId: string;
  email: string;
  fullName: string;
  companyId: string;
  companyName: string;
  currencyCode: string;
  timezone: string;
  roleCode: string;
  roleName: string;
  demo: boolean;
};

export async function getAppSession(): Promise<AppSession | null> {
  if (isDemoMode()) {
    const store = getDemoStore();
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("demo_session")?.value ?? store.sessionUserId;
    if (!sessionId) return null;
    const user = store.users.find((u) => u.id === sessionId);
    if (!user) return null;
    const role = store.roles.find((r) => r.id === user.roleId);
    store.sessionUserId = user.id;
    return {
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
      companyId: store.company.id,
      companyName: store.company.displayName || store.company.legalName,
      currencyCode: store.company.currencyCode,
      timezone: store.company.timezone,
      roleCode: role?.code ?? "owner",
      roleName: role?.name ?? "Owner",
      demo: true,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: membership } = await supabase
    .from("company_members")
    .select("company_id, roles(code, name), companies(id, legal_name, display_name, currency_code, timezone)")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .limit(1)
    .maybeSingle();

  if (!membership) {
    return {
      userId: user.id,
      email: user.email ?? "",
      fullName: user.user_metadata?.full_name ?? user.email ?? "User",
      companyId: "",
      companyName: "",
      currencyCode: "PKR",
      timezone: "Asia/Karachi",
      roleCode: "",
      roleName: "",
      demo: false,
    };
  }

  const company = membership.companies as unknown as {
    id: string;
    legal_name: string;
    display_name: string | null;
    currency_code: string;
    timezone: string;
  };
  const role = membership.roles as unknown as { code: string; name: string };

  return {
    userId: user.id,
    email: user.email ?? "",
    fullName: user.user_metadata?.full_name ?? user.email ?? "User",
    companyId: company.id,
    companyName: company.display_name || company.legal_name,
    currencyCode: company.currency_code,
    timezone: company.timezone,
    roleCode: role.code,
    roleName: role.name,
    demo: false,
  };
}
