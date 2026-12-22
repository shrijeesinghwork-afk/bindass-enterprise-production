"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function createJob(form: FormData) {
  const { supabase } = await requireAdmin();
  const title = value(form, "title");
  const description = value(form, "description");
  if (!title || title.length > 160 || description.length > 8000) redirect("/admin?error=Invalid%20job%20details");
  const { error } = await supabase.from("job_posts").insert({ title, description, is_published: form.get("is_published") === "on" });
  if (error) redirect("/admin?error=Could%20not%20save%20job");
  revalidatePath("/admin"); revalidatePath("/careers"); redirect("/admin?saved=job");
}

export async function deleteJob(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = value(form, "id");
  if (!id) redirect("/admin?error=Missing%20job");
  const { error } = await supabase.from("job_posts").delete().eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20delete%20job");
  revalidatePath("/admin"); revalidatePath("/careers"); redirect("/admin?saved=deleted");
}

export async function createTeamMember(form: FormData) {
  const { supabase } = await requireAdmin();
  const full_name = value(form, "full_name");
  const job_title = value(form, "job_title");
  if (!full_name || !job_title || full_name.length > 100 || job_title.length > 160) redirect("/admin?error=Invalid%20team%20details");
  const { error } = await supabase.from("team_members").insert({ full_name, job_title, is_leadership: form.get("is_leadership") === "on", sort_order: Number(value(form, "sort_order") || 0), is_active: true });
  if (error) redirect("/admin?error=Could%20not%20add%20team%20member");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=team");
}

export async function toggleTeamMember(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = value(form, "id");
  const is_active = value(form, "is_active") === "true";
  if (!id) redirect("/admin?error=Missing%20team%20member");
  const { error } = await supabase.from("team_members").update({ is_active: !is_active }).eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20update%20team%20member");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=team");
}

export async function updateEnquiryStatus(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = value(form, "id");
  const status = value(form, "status");
  if (!id || !["new", "in_progress", "closed"].includes(status)) redirect("/admin?error=Invalid%20enquiry%20status");
  const { error } = await supabase.from("enquiries").update({ status }).eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20update%20enquiry");
  revalidatePath("/admin"); redirect("/admin?saved=enquiry");
}

export async function createPage(form: FormData) {
  const { supabase } = await requireAdmin();
  const title = value(form, "title");
  const slug = value(form, "slug").toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  const body = value(form, "body");
  if (!title || !slug || title.length > 160 || body.length > 20000) redirect("/admin?error=Invalid%20page%20details");
  const { error } = await supabase.from("site_pages").insert({ title, slug, content: { body }, is_published: form.get("is_published") === "on" });
  if (error) redirect("/admin?error=Could%20not%20save%20page");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=page");
}

export async function updateJob(form: FormData) {
  const { supabase } = await requireAdmin();
  const id = value(form, "id"); const title = value(form, "title"); const description = value(form, "description");
  if (!id || !title || title.length > 160 || description.length > 8000) redirect("/admin?error=Invalid%20job%20details");
  const { error } = await supabase.from("job_posts").update({ title, description, is_published: form.get("is_published") === "on", updated_at: new Date().toISOString() }).eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20update%20job");
  revalidatePath("/admin"); revalidatePath("/careers"); redirect("/admin?saved=job");
}

export async function deleteTeamMember(form: FormData) {
  const { supabase } = await requireAdmin(); const id = value(form, "id");
  if (!id) redirect("/admin?error=Missing%20team%20member");
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20delete%20team%20member");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=team");
}

export async function updateTeamMember(form: FormData) {
  const { supabase } = await requireAdmin(); const id = value(form, "id");
  const full_name = value(form, "full_name"); const job_title = value(form, "job_title");
  if (!id || !full_name || !job_title || full_name.length > 100 || job_title.length > 160) redirect("/admin?error=Invalid%20team%20details");
  const { error } = await supabase.from("team_members").update({ full_name, job_title, is_leadership: form.get("is_leadership") === "on", sort_order: Number(value(form, "sort_order") || 0) }).eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20update%20team%20member");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=team");
}

export async function updatePage(form: FormData) {
  const { supabase } = await requireAdmin(); const id = value(form, "id");
  const title = value(form, "title"); const slug = value(form, "slug").toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  const body = value(form, "body");
  if (!id || !title || !slug || title.length > 160 || body.length > 20000) redirect("/admin?error=Invalid%20page%20details");
  const { error } = await supabase.from("site_pages").update({ title, slug, content: { body }, is_published: form.get("is_published") === "on", updated_at: new Date().toISOString() }).eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20update%20page");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=page");
}

export async function deletePage(form: FormData) {
  const { supabase } = await requireAdmin(); const id = value(form, "id");
  if (!id) redirect("/admin?error=Missing%20page");
  const { error } = await supabase.from("site_pages").delete().eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20delete%20page");
  revalidatePath("/"); revalidatePath("/admin"); redirect("/admin?saved=page");
}

export async function updateApplicationStatus(form: FormData) {
  const { supabase } = await requireAdmin(); const id = value(form, "id"); const status = value(form, "status");
  if (!id || !["new", "reviewing", "shortlisted", "rejected", "hired"].includes(status)) redirect("/admin?error=Invalid%20application%20status");
  const { error } = await supabase.from("career_applications").update({ status }).eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20update%20application");
  revalidatePath("/admin"); redirect("/admin?saved=application");
}

export async function createPortfolioProject(form: FormData) {
  const { supabase } = await requireAdmin(); const title = value(form, "title"); const website_url = value(form, "website_url");
  if (!title || title.length > 180 || !/^https:\/\//i.test(website_url)) redirect("/admin?error=Enter%20a%20valid%20project%20and%20HTTPS%20URL");
  const { error } = await supabase.from("portfolio_projects").insert({ title, website_url, is_published: form.get("is_published") === "on" });
  if (error) redirect("/admin?error=Could%20not%20add%20project");
  revalidatePath("/admin"); redirect("/admin?saved=portfolio");
}
export async function updatePortfolioProject(form: FormData) {
  const { supabase } = await requireAdmin(); const id = value(form, "id"); const title = value(form, "title"); const website_url = value(form, "website_url");
  if (!id || !title || !/^https:\/\//i.test(website_url)) redirect("/admin?error=Invalid%20project%20details");
  const { error } = await supabase.from("portfolio_projects").update({ title, website_url, is_published: form.get("is_published") === "on" }).eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20update%20project");
  revalidatePath("/admin"); redirect("/admin?saved=portfolio");
}
export async function deletePortfolioProject(form: FormData) {
  const { supabase } = await requireAdmin(); const id = value(form, "id");
  if (!id) redirect("/admin?error=Missing%20project");
  const { error } = await supabase.from("portfolio_projects").delete().eq("id", id);
  if (error) redirect("/admin?error=Could%20not%20delete%20project");
  revalidatePath("/admin"); redirect("/admin?saved=portfolio");
}
export async function createBlogPost(form: FormData) {
  const { supabase } = await requireAdmin(); const title = value(form, "title"); const excerpt = value(form, "excerpt"); const content = value(form, "content");
  const slug = value(form, "slug").toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"");
  const is_published = form.get("is_published") === "on";
  if (!title || !slug || title.length>180 || excerpt.length>500 || content.length>20000) redirect("/admin?error=Invalid%20blog%20details");
  const { error } = await supabase.from("blog_posts").insert({ title, slug, excerpt, content, is_published, published_at:is_published?new Date().toISOString():null });
  if (error) redirect("/admin?error=Could%20not%20save%20blog");
  revalidatePath("/blog"); revalidatePath("/admin"); redirect("/admin?saved=blog");
}
export async function updateBlogPost(form: FormData) {
  const { supabase } = await requireAdmin(); const id=value(form,"id"); const title=value(form,"title"); const excerpt=value(form,"excerpt"); const content=value(form,"content");
  const slug=value(form,"slug").toLowerCase().replace(/[^a-z0-9-]/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,""); const is_published=form.get("is_published")==="on";
  if(!id||!title||!slug||title.length>180||excerpt.length>500||content.length>20000) redirect("/admin?error=Invalid%20blog%20details");
  const {error}=await supabase.from("blog_posts").update({title,slug,excerpt,content,is_published,published_at:is_published?new Date().toISOString():null,updated_at:new Date().toISOString()}).eq("id",id);
  if(error) redirect("/admin?error=Could%20not%20update%20blog");
  revalidatePath("/blog"); revalidatePath("/admin"); redirect("/admin?saved=blog");
}
export async function deleteBlogPost(form: FormData) {
  const {supabase}=await requireAdmin(); const id=value(form,"id"); if(!id) redirect("/admin?error=Missing%20blog");
  const {error}=await supabase.from("blog_posts").delete().eq("id",id); if(error) redirect("/admin?error=Could%20not%20delete%20blog");
  revalidatePath("/blog"); revalidatePath("/admin"); redirect("/admin?saved=blog");
}
