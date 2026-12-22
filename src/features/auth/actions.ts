"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/supabase/env";
import { audit, getDemoStore, newId } from "@/lib/demo/store";
import { createClient } from "@/lib/supabase/server";
import { companyOnboardingSchema, signInSchema, signUpSchema } from "@/lib/validation/common";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function signInAction(formData: FormData): Promise<ActionResult> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };

  if (isDemoMode()) {
    const store = getDemoStore();
    const user = store.users.find(
      (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase() && u.password === parsed.data.password,
    );
    if (!user) return { ok: false, error: "Invalid email or password" };
    store.sessionUserId = user.id;
    const cookieStore = await cookies();
    cookieStore.set("demo_session", user.id, { httpOnly: true, path: "/", sameSite: "lax" });
    audit("sign_in", "user", user.id);
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, error: error.message };
  redirect("/dashboard");
}

export async function signUpAction(formData: FormData): Promise<ActionResult> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
  });
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };

  if (isDemoMode()) {
    const store = getDemoStore();
    if (store.users.some((u) => u.email.toLowerCase() === parsed.data.email.toLowerCase())) {
      return { ok: false, error: "Email already registered" };
    }
    const user = {
      id: newId(),
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      password: parsed.data.password,
      roleId: store.roles[0]?.id ?? newId(),
    };
    store.users.push(user);
    store.sessionUserId = user.id;
    const cookieStore = await cookies();
    cookieStore.set("demo_session", user.id, { httpOnly: true, path: "/", sameSite: "lax" });
    audit("sign_up", "user", user.id);
    redirect("/onboarding");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName } },
  });
  if (error) return { ok: false, error: error.message };
  redirect("/onboarding");
}

export async function signOutAction() {
  if (isDemoMode()) {
    const store = getDemoStore();
    store.sessionUserId = null;
    const cookieStore = await cookies();
    cookieStore.delete("demo_session");
    redirect("/login");
  }
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function onboardCompanyAction(formData: FormData): Promise<ActionResult> {
  const parsed = companyOnboardingSchema.safeParse({
    legalName: formData.get("legalName"),
    displayName: formData.get("displayName") || undefined,
    currencyCode: formData.get("currencyCode") || "PKR",
    timezone: formData.get("timezone") || "Asia/Karachi",
    fiscalYearStartMonth: formData.get("fiscalYearStartMonth") || 7,
    email: formData.get("email") || "",
    phone: formData.get("phone") || undefined,
    address: formData.get("address") || undefined,
  });
  if (!parsed.success) return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };

  if (isDemoMode()) {
    const store = getDemoStore();
    store.company = {
      ...store.company,
      legalName: parsed.data.legalName,
      displayName: parsed.data.displayName || parsed.data.legalName,
      currencyCode: parsed.data.currencyCode,
      timezone: parsed.data.timezone,
      fiscalYearStartMonth: parsed.data.fiscalYearStartMonth,
      email: parsed.data.email || undefined,
      phone: parsed.data.phone,
      address: parsed.data.address,
    };
    audit("onboard_company", "company", store.company.id);
    redirect("/dashboard");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Not authenticated" };

  const { data: company, error } = await supabase
    .from("companies")
    .insert({
      legal_name: parsed.data.legalName,
      display_name: parsed.data.displayName || parsed.data.legalName,
      currency_code: parsed.data.currencyCode,
      timezone: parsed.data.timezone,
      fiscal_year_start_month: parsed.data.fiscalYearStartMonth,
      email: parsed.data.email || null,
      phone: parsed.data.phone || null,
      address: parsed.data.address || null,
    })
    .select("id")
    .single();
  if (error || !company) return { ok: false, error: error?.message ?? "Failed to create company" };

  const { data: role, error: roleError } = await supabase
    .from("roles")
    .insert({ company_id: company.id, code: "owner", name: "Owner", is_system: true })
    .select("id")
    .single();
  if (roleError || !role) return { ok: false, error: roleError?.message ?? "Failed to create role" };

  const { error: memberError } = await supabase.from("company_members").insert({
    company_id: company.id,
    user_id: user.id,
    role_id: role.id,
  });
  if (memberError) return { ok: false, error: memberError.message };

  redirect("/dashboard");
}
