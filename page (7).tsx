import Link from "next/link";
import {notFound} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export default async function BlogPostPage({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const supabase=await createClient();const {data:post}=await supabase.from("blog_posts").select("title,content,excerpt,published_at").eq("slug",slug).eq("is_published",true).maybeSingle();if(!post)notFound();return <main className="admin-shell"><Link href="/blog">← Blog</Link><p className="eyebrow">BINDASS ENTERPRISE / INSIGHTS</p><h1 style={{fontFamily:"Playfair Display"}}>{post.title}</h1><p className="lead">{post.excerpt}</p><article className="article-body">{post.content.split("\n").map((line:string,i:number)=><p key={i}>{line}</p>)}</article></main>}
