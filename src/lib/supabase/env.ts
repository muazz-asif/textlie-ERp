export function getSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  const configured =
    Boolean(url) &&
    Boolean(anonKey) &&
    !url.includes("your-project") &&
    anonKey !== "your-anon-key";

  return { url, anonKey, serviceRoleKey, configured };
}

export function isDemoMode() {
  return process.env.DEMO_MODE === "true" || !getSupabaseEnv().configured;
}
