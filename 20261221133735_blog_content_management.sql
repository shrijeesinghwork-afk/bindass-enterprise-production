create table if not exists public.blog_posts (
 id uuid primary key default gen_random_uuid(),
 title text not null check(char_length(title) between 1 and 180),
 slug text not null unique,
 excerpt text not null default '' check(char_length(excerpt)<=500),
 content text not null default '' check(char_length(content)<=20000),
 is_published boolean not null default false,
 published_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.blog_posts enable row level security;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
create policy "published blogs or admin read" on public.blog_posts for select to anon, authenticated
using(is_published or (select private.is_admin()));
create policy "admin inserts blogs" on public.blog_posts for insert to authenticated with check((select private.is_admin()));
create policy "admin updates blogs" on public.blog_posts for update to authenticated using((select private.is_admin())) with check((select private.is_admin()));
create policy "admin deletes blogs" on public.blog_posts for delete to authenticated using((select private.is_admin()));
