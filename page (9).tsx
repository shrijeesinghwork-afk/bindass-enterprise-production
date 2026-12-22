import { verifyOtp } from "../actions";
import Link from "next/link";

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{channel?:string;destination?:string;name?:string;error?:string}> }) {
  const q = await searchParams;
  const channel = q.channel === "phone" ? "phone" : "email";
  return <main className="admin-shell"><Link href="/login">← Back</Link><p className="eyebrow">VERIFY CONTACT</p><h1 style={{fontFamily:"Playfair Display"}}>Enter your OTP</h1><p className="muted">Code sent to {q.destination ?? "your contact"}.</p>{q.error && <p className="error">{q.error}</p>}
    <form className="form" action={verifyOtp}>
      <input type="hidden" name="channel" value={channel}/><input type="hidden" name="destination" value={q.destination ?? ""}/><input type="hidden" name="fullName" value={q.name ?? ""}/>
      <label>6-digit verification code<input name="token" inputMode="numeric" pattern="[0-9]{6}" minLength={6} maxLength={6} required autoComplete="one-time-code"/></label>
      <button className="btn" type="submit">Verify and continue</button>
    </form>
  </main>;
}
