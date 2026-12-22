"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export async function requestPhoneLink(form:FormData){
 const phone=String(form.get("phone")??"").trim();
 if(!/^\+[1-9]\d{7,14}$/.test(phone)) redirect("/account?error=Use%20international%20phone%20format");
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user || user.email?.toLowerCase()!==process.env.ADMIN_EMAIL?.toLowerCase()) redirect("/account?error=Not%20authorized");
 const {error}=await supabase.auth.updateUser({phone});
 if(error) redirect("/account?error=Could%20not%20send%20phone%20OTP.%20Check%20SMS%20provider");
 redirect("/account?phonePending=1");
}
export async function verifyPhoneLink(form:FormData){
 const phone=String(form.get("phone")??"").trim();
 const token=String(form.get("token")??"").trim();
 if(!/^\+[1-9]\d{7,14}$/.test(phone)||!/^\d{6}$/.test(token)) redirect("/account?error=Invalid%20phone%20or%20OTP");
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user || user.email?.toLowerCase()!==process.env.ADMIN_EMAIL?.toLowerCase()) redirect("/account?error=Not%20authorized");
 const {error}=await supabase.auth.verifyOtp({phone,token,type:"phone_change"});
 if(error) redirect("/account?error=Phone%20verification%20failed");
 await supabase.from("profiles").update({phone}).eq("id",user.id);
 await supabase.rpc("promote_verified_bindass_admin");
 redirect("/account?phoneVerified=1");
}
