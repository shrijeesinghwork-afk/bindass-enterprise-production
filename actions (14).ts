"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
export async function submitApplication(form:FormData){
 const {supabase,user}=await requireUser();
 const jobId=String(form.get("jobId")??"");
 const name=String(form.get("name")??"").trim();
 const email=String(form.get("email")??"").trim();
 const phone=String(form.get("phone")??"").trim();
 const resume=String(form.get("resume_url")??"").trim();
 const note=String(form.get("cover_note")??"").trim();
 if(!jobId||!name||name.length>100||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||note.length>5000) redirect(`/careers/apply/${jobId}?error=Please%20check%20the%20application%20fields`);
 const {data:job}=await supabase.from("job_posts").select("id").eq("id",jobId).eq("is_published",true).maybeSingle();
 if(!job) redirect("/careers?error=This%20opening%20is%20no%20longer%20available");
 const {error}=await supabase.from("career_applications").insert({user_id:user.id,job_post_id:jobId,applicant_name:name,email,phone:phone||null,resume_url:resume||null,cover_note:note});
 if(error) redirect(`/careers/apply/${jobId}?error=Unable%20to%20submit%20application`);
 await supabase.from("audit_logs").insert({user_id:user.id,event_type:"career.application_submitted",metadata:{job_id:jobId}});
 revalidatePath("/admin"); redirect("/careers?submitted=1");
}
