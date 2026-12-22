import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export async function POST(request:Request) {
  const origin = request.headers.get("origin");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (origin && siteUrl && new URL(origin).origin !== new URL(siteUrl).origin) return NextResponse.json({error:"Invalid request origin."},{status:403});
  const body = await request.json().catch(()=>null);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!/^\d{20}$/.test(password)) return NextResponse.json({error:"Enter the 20-digit access code."},{status:400});
  const supabase = await createClient();
  const {data:{user}} = await supabase.auth.getUser();
  if (!user) return NextResponse.json({error:"Sign in before accessing the portfolio."},{status:401});
  const {data,error} = await supabase.rpc("unlock_portfolio",{p_password:password});
  if (error) return NextResponse.json({error:error.message.includes("Too many attempts")?"Too many attempts. Try again later.":"Invalid portfolio access code."},{status:403});
  return NextResponse.json({projects:data ?? []},{headers:{"Cache-Control":"no-store"}});
}
