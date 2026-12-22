import { requestOtp } from "./actions";
import Link from "next/link";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{error?:string}> }) {
  const { error } = await searchParams;
  return <main className="admin-shell"><Link href="/">← Bindass Enterprise</Link><p className="eyebrow">SECURE CLIENT ACCESS</p><h1 style={{fontFamily:"Playfair Display"}}>Sign in with OTP</h1><p className="muted">Enter your name and choose one verified contact channel. An actual OTP is sent through your configured Supabase provider.</p>
    {error && <p className="error">{error}</p>}
    <form className="form" action={requestOtp}>
      <label>Full name<input name="fullName" required maxLength={100} autoComplete="name"/></label>
      <label>Verification channel<select name="channel"><option value="email">Email OTP</option><option value="phone">Phone SMS OTP</option></select></label>
      <label>Email address or phone number<input name="destination" required placeholder="name@example.com or +919876543210"/></label>
      <button className="btn" type="submit">Send one-time code</button>
      <p className="notice">Phone OTP delivery requires an SMS provider configured in Supabase Auth. Email OTP requires working SMTP/email settings. No OTP is simulated.</p>
    </form>
  </main>;
}
