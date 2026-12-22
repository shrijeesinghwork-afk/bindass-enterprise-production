"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
export async function rotatePortfolioPassword(form: FormData) {
  const { supabase } = await requireAdmin();
  const password = String(form.get("password") ?? "").trim();
  if (!/^\d{20}$/.test(password)) redirect("/admin?error=Portfolio%20password%20must%20be%2020%20digits");
  const { error } = await supabase.rpc("set_portfolio_password", { p_password: password });
  if (error) redirect("/admin?error=Could%20not%20rotate%20portfolio%20password");
  revalidatePath("/admin"); redirect("/admin?saved=portfolio-password");
}
