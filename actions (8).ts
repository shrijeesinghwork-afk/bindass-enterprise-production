"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function clean(value: FormDataEntryValue | null) {
  return String(value ?? "").trim();
}

export async function requestOtp(formData: FormData) {
  const channel = clean(formData.get("channel"));
  const destination = clean(formData.get("destination"));
  const fullName = clean(formData.get("fullName"));
  if (!fullName || fullName.length > 100) redirect("/login?error=Enter%20your%20full%20name");
  const supabase = await createClient();

  if (channel === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destination)) redirect("/login?error=Enter%20a%20valid%20email");
    const { error } = await supabase.auth.signInWithOtp({
      email: destination,
      options: { shouldCreateUser: true, data: { full_name: fullName } }
    });
    if (error) redirect("/login?error=Unable%20to%20send%20OTP.%20Check%20email%20configuration");
  } else if (channel === "phone") {
    if (!/^\+[1-9]\d{7,14}$/.test(destination)) redirect("/login?error=Use%20international%20phone%20format%20such%20as%20%2B91...");
    const { error } = await supabase.auth.signInWithOtp({
      phone: destination,
      options: { shouldCreateUser: true, data: { full_name: fullName } }
    });
    if (error) redirect("/login?error=Unable%20to%20send%20SMS%20OTP.%20Check%20SMS%20provider%20configuration");
  } else {
    redirect("/login?error=Choose%20email%20or%20phone");
  }
  redirect(`/login/verify?channel=${channel}&destination=${encodeURIComponent(destination)}&name=${encodeURIComponent(fullName)}`);
}

export async function verifyOtp(formData: FormData) {
  const channel = clean(formData.get("channel"));
  const destination = clean(formData.get("destination"));
  const token = clean(formData.get("token"));
  const name = clean(formData.get("fullName"));
  if (channel !== "email" && channel !== "phone") redirect("/login?error=Invalid%20verification%20channel");
  if (!/^\d{6}$/.test(token)) redirect("/login/verify?error=Enter%20the%206-digit%20OTP");
  const supabase = await createClient();

  const result = channel === "email"
    ? await supabase.auth.verifyOtp({ email: destination, token, type: "email" })
    : await supabase.auth.verifyOtp({ phone: destination, token, type: "sms" });

  if (result.error || !result.data.user) redirect(`/login/verify?channel=${channel}&destination=${encodeURIComponent(destination)}&name=${encodeURIComponent(name)}&error=OTP%20verification%20failed`);
  const user = result.data.user;
  const { error: profileError } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: name || String(user.user_metadata?.full_name ?? "Website visitor"),
    email: user.email ?? null,
    phone: user.phone ?? null
  }, { onConflict: "id", ignoreDuplicates: true });
  if (profileError) redirect("/login?error=Profile%20setup%20failed");
  await supabase.from("audit_logs").insert({ user_id: user.id, event_type: "auth.otp_verified", metadata: { channel } });
  await supabase.rpc("promote_verified_bindass_admin");
  redirect("/account");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
