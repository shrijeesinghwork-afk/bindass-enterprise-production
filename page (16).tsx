import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function CareersPage(){
 const supabase=await createClient();
 const {data:jobs}=await supabase.from("job_posts").select("id,title,description,created_at").eq("is_published",true).order("created_at",{ascending:false});
 return <main className="admin-shell"><Link href="/">← Website</Link><p className="eyebrow">CAREERS / OPPORTUNITIES</p><h1 style={{fontFamily:"Playfair Display"}}>Build with Bindass.</h1><p className="lead">Explore current openings. Applications require a verified website account.</p>{(jobs??[]).length===0?<p className="notice">There are no published openings at the moment.</p>:(jobs??[]).map(j=><article className="card" key={j.id}><h2>{j.title}</h2><p>{j.description}</p><Link className="btn" href={`/login?next=/careers/apply/${j.id}`}>Sign in to apply</Link></article>)}</main>
}
