import Link from "next/link";
import {notFound} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export default async function ManagedPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const supabase=await createClient();const {data:page}=await supabase.from("site_pages").select("title,content").eq("slug",slug).eq("is_published",true).maybeSingle();if(!page)notFound();const body=String((page.content as {body?:string}|null)?.body??"");return <main className="admin-shell"><Link href="/">← Website</Link><p className="eyebrow">BINDASS ENTERPRISE</p><h1 style={{fontFamily:"Playfair Display"}}>{page.title}</h1><article className="article-body">{body.split("\n").map((line,i)=><p key={i}>{line}</p>)}</article></main>}
