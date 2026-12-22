import Link from "next/link";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export default async function AdminVerifyRequired() {
  const { user } = await requireUser();
  return <main className="admin-shell"><Link href="/account">← Account</Link><p className="eyebrow">ADMIN SECURITY CHECK</p><h1 style={{fontFamily:"Playfair Display"}}>Additional verification required</h1><p className="muted">Admin access requires the designated admin email and phone to both be linked to this same Supabase Auth account and independently verified.</p><div className="admin-tile"><p>Email: {user.email ?? "Not linked"} · {user.email_confirmed_at ? "Verified" : "Not verified"}</p><p>Phone: {user.phone ?? "Not linked"} · {user.phone_confirmed_at ? "Verified" : "Not verified"}</p></div><p className="notice">An administrator must configure the designated identity and verify both channels in Supabase Auth before admin access is enabled.</p></main>;
}
