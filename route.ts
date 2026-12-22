import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (origin && siteUrl && new URL(origin).origin !== new URL(siteUrl).origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body.name !== "string" || typeof body.email !== "string" ||
      typeof body.phone !== "string" || typeof body.details !== "string") {
    return NextResponse.json({ error: "Please complete the required fields." }, { status: 400 });
  }
  const name = body.name.trim().slice(0,100);
  const email = body.email.trim().slice(0,254);
  const phone = body.phone.trim().slice(0,20);
  const details = body.details.trim().slice(0,5000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !details) {
    return NextResponse.json({ error: "Invalid enquiry details." }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please sign in before submitting an enquiry." }, { status: 401 });

  const { error } = await supabase.from("enquiries").insert({
    user_id: user.id, name, email, phone,
    company: typeof body.company === "string" ? body.company.trim().slice(0,150) : null,
    service: typeof body.service === "string" ? body.service.slice(0,100) : null,
    budget: typeof body.budget === "string" ? body.budget.slice(0,80) : null,
    whatsapp: typeof body.whatsapp === "string" ? body.whatsapp.trim().slice(0,20) : null,
    website_url: typeof body.website_url === "string" ? body.website_url.trim().slice(0,500) : null,
    preferred_contact: typeof body.preferred_contact === "string" ? body.preferred_contact.slice(0,40) : null,
    preferred_time: typeof body.preferred_time === "string" ? body.preferred_time.slice(0,120) : null,
    preferred_date_range: typeof body.preferred_date_range === "string" ? body.preferred_date_range.slice(0,120) : null,
    additional_info: typeof body.additional_info === "string" ? body.additional_info.slice(0,2000) : null,
    details
  });
  if (error) return NextResponse.json({ error: "Unable to save enquiry right now." }, { status: 500 });
  await supabase.from("audit_logs").insert({ user_id: user.id, event_type: "enquiry.submitted", metadata: { service: typeof body.service === "string" ? body.service.slice(0,100) : null } });
  return NextResponse.json({ ok: true });
}
