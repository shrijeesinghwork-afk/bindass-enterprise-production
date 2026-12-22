import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { signOut } from "@/app/login/actions";
import { requestPhoneLink, verifyPhoneLink } from "./actions";
export const dynamic = "force-dynamic";
export default async function AccountPage({searchParams}:{searchParams:Promise<{error?:string;phonePending?:string;phoneVerified?:string}>}) {
  const q=await searchParams;
  const { supabase, user } = await requireUser();
  const { data: profile } = await supabase.from("profiles").select("full_name,email,phone,role").eq("id", user.id).maybeSingle();
  const isAdminEmail=user.email?.toLowerCase()===process.env.ADMIN_EMAIL?.toLowerCase();
  return <main className="admin-shell"><Link href="/">← Website</Link><p className="eyebrow">CLIENT ACCOUNT</p><h1 style={{fontFamily:"Playfair Display"}}>Welcome, {profile?.full_name ?? "visitor"}</h1>
    {q.error&&<p className="error">{q.error.replaceAll("%20"," ")}</p>}{q.phoneVerified&&<p className="success">Phone verified. Administrator access will be available after both contact channels are confirmed.</p>}
    <div className="admin-grid"><div className="admin-tile"><b>Verified email</b><p className="muted">{user.email ?? "Not linked"}</p></div><div className="admin-tile"><b>Phone</b><p className="muted">{user.phone ?? "Not linked"} · {user.phone_confirmed_at ? "Verified" : "Not verified"}</p></div><div className="admin-tile"><b>Account role</b><p className="muted">{profile?.role ?? "user"}</p></div></div>
    {isAdminEmail&&!user.phone_confirmed_at&&<section className="admin-section"><h2>Verify administrator phone</h2><p className="muted">The administrator email and phone must be verified on this same account.</p><form className="form" action={requestPhoneLink}><label>Administrator phone<input name="phone" defaultValue={user.phone??process.env.ADMIN_PHONE} required/></label><button className="btn">Send phone OTP</button></form>{q.phonePending&&<form className="form" action={verifyPhoneLink}><label>Phone number<input name="phone" defaultValue={user.phone??process.env.ADMIN_PHONE} required/></label><label>6-digit OTP<input name="token" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required/></label><button className="btn">Verify phone</button></form>}</section>}
    <p className="notice">Administrative access is granted only after the designated email and phone are independently verified on the same account and the database confirms the identity.</p><p><Link className="btn" href="/admin">Open admin dashboard</Link></p><form action={signOut}><button className="btn" type="submit">Sign out</button></form></main>;
}
