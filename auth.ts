import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/login");
  return { supabase, user };
}

export async function requireAdmin() {
  const { supabase, user } = await requireUser();
  const expectedEmail = process.env.ADMIN_EMAIL?.toLowerCase();
  const expectedPhone = process.env.ADMIN_PHONE;
  const emailVerified = Boolean(user.email_confirmed_at && user.email?.toLowerCase() === expectedEmail);
  const phoneVerified = Boolean(user.phone_confirmed_at && user.phone === expectedPhone);

  if (!emailVerified || !phoneVerified) redirect("/admin/verify-required");

  const { data: profile, error } = await supabase
    .from("profiles").select("role").eq("id", user.id).maybeSingle();

  if (error || profile?.role !== "admin") redirect("/account");
  return { supabase, user };
}
