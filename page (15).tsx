import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { submitApplication } from "../actions";
export const dynamic="force-dynamic";
export default async function ApplyPage({params,searchParams}:{params:Promise<{jobId:string}>;searchParams:Promise<{error?:string}>}){
 const {jobId}=await params; const q=await searchParams; const supabase=await createClient();
 const {data:job}=await supabase.from("job_posts").select("id,title,description").eq("id",jobId).eq("is_published",true).maybeSingle();
 if(!job)return <main className="admin-shell"><Link href="/careers">← Careers</Link><h1>Opening unavailable</h1></main>;
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return <main className="admin-shell"><Link href="/careers">← Careers</Link><h1>Sign in required</h1><Link className="btn" href={`/login?next=/careers/apply/${jobId}`}>Sign in to apply</Link></main>;
 return <main className="admin-shell"><Link href="/careers">← Careers</Link><p className="eyebrow">CAREER APPLICATION</p><h1 style={{fontFamily:"Playfair Display"}}>{job.title}</h1><p>{job.description}</p>{q.error&&<p className="error">{q.error}</p>}<form className="form" action={submitApplication}><input type="hidden" name="jobId" value={job.id}/><label>Full name<input name="name" required maxLength={100} defaultValue={String(user.user_metadata?.full_name??"")}/></label><label>Email<input name="email" type="email" required defaultValue={user.email??""}/></label><label>Phone<input name="phone" type="tel" defaultValue={user.phone??""}/></label><label>Resume link (optional)<input name="resume_url" type="url" placeholder="https://..."/></label><label>Cover note<textarea name="cover_note" rows={5} maxLength={5000}/></label><button className="btn">Submit application</button><p className="notice">Only provide job-relevant information. Do not include identity documents or sensitive personal details.</p></form></main>;
}
