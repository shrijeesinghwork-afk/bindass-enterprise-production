"use client";
import { useState, type FormEvent } from "react";
export default function UnlockForm() {
  const [password,setPassword] = useState("");
  const [rows,setRows] = useState<{title:string;website_url:string}[]>([]);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(""); setRows([]);
    try {
      const response = await fetch("/api/portfolio/unlock", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password})});
      const data = await response.json();
      if (!response.ok) setError(data.error ?? "Unable to unlock portfolio."); else setRows(data.projects ?? []);
    } catch { setError("Unable to connect. Please try again."); }
    finally { setBusy(false); }
  }
  return <><form className="form" onSubmit={submit}><label>20-digit portfolio access code<input value={password} onChange={e=>setPassword(e.target.value.replace(/\D/g,"").slice(0,20))} inputMode="numeric" pattern="[0-9]{20}" maxLength={20} required/></label><button className="btn" disabled={busy || password.length!==20}>{busy?"Checking…":"Unlock portfolio"}</button></form>{error&&<p className="error">{error}</p>}{rows.length>0&&<div className="cards">{rows.map(p=><article className="card" key={p.website_url}><h3>{p.title}</h3><a href={p.website_url} target="_blank" rel="noreferrer">Visit website ↗</a></article>)}</div>}</>;
}
