create extension if not exists pgcrypto;

drop policy if exists "admin manages profiles" on public.profiles;
drop policy if exists "profile self read" on public.profiles;
drop policy if exists "profile self insert as user" on public.profiles;
drop policy if exists "profile self update nonprivileged" on public.profiles;
create policy "profiles read own or admin" on public.profiles for select to authenticated
using ((select auth.uid()) = id or (select private.is_admin()));
create policy "profiles insert own user" on public.profiles for insert to authenticated
with check ((select auth.uid()) = id and role = 'user');
create policy "profiles update own user" on public.profiles for update to authenticated
using ((select auth.uid()) = id and role = 'user')
with check ((select auth.uid()) = id and role = 'user');
create policy "admin update profiles" on public.profiles for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete profiles" on public.profiles for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "published jobs readable" on public.job_posts;
drop policy if exists "admin reads all jobs" on public.job_posts;
drop policy if exists "admin manages jobs" on public.job_posts;
create policy "jobs readable published or admin" on public.job_posts for select to anon, authenticated
using (is_published or (select private.is_admin()));
create policy "admin inserts jobs" on public.job_posts for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates jobs" on public.job_posts for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes jobs" on public.job_posts for delete to authenticated
using ((select private.is_admin()));

drop policy if exists "published pages readable" on public.site_pages;
drop policy if exists "admin reads all pages" on public.site_pages;
drop policy if exists "admin manages pages" on public.site_pages;
create policy "pages readable published or admin" on public.site_pages for select to anon, authenticated
using (is_published or (select private.is_admin()));
create policy "admin inserts pages" on public.site_pages for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates pages" on public.site_pages for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes pages" on public.site_pages for delete to authenticated
using ((select private.is_admin()));

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 100),
  job_title text not null check (char_length(job_title) between 1 and 160),
  is_leadership boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.team_members enable row level security;
grant select on public.team_members to anon, authenticated;
grant insert, update, delete on public.team_members to authenticated;
create policy "active team public readable" on public.team_members for select to anon, authenticated
using (is_active or (select private.is_admin()));
create policy "admin inserts team" on public.team_members for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates team" on public.team_members for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes team" on public.team_members for delete to authenticated
using ((select private.is_admin()));

create table if not exists public.career_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  job_post_id uuid references public.job_posts(id) on delete set null,
  applicant_name text not null check (char_length(applicant_name) between 1 and 100),
  email text not null,
  phone text,
  resume_url text,
  cover_note text not null default '' check (char_length(cover_note) <= 5000),
  status text not null default 'new' check (status in ('new','reviewing','shortlisted','rejected','hired')),
  created_at timestamptz not null default now()
);
alter table public.career_applications enable row level security;
grant select, insert on public.career_applications to authenticated;
create policy "applicants create own application" on public.career_applications for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "admin reads applications" on public.career_applications for select to authenticated
using ((select private.is_admin()));
create policy "admin updates applications" on public.career_applications for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

create table if not exists public.portfolio_gate (
  id integer primary key default 1 check (id = 1),
  password_hash text not null,
  updated_at timestamptz not null default now()
);
alter table public.portfolio_gate enable row level security;
revoke all on public.portfolio_gate from anon, authenticated;
grant select, insert, update on public.portfolio_gate to authenticated;
create policy "admin reads portfolio gate" on public.portfolio_gate for select to authenticated
using ((select private.is_admin()));
create policy "admin inserts portfolio gate" on public.portfolio_gate for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates portfolio gate" on public.portfolio_gate for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));

revoke all on public.portfolio_projects from anon, authenticated;
grant select, insert, update, delete on public.portfolio_projects to authenticated;
drop policy if exists "admin manages portfolio" on public.portfolio_projects;
create policy "admin reads portfolio" on public.portfolio_projects for select to authenticated
using ((select private.is_admin()));
create policy "admin inserts portfolio" on public.portfolio_projects for insert to authenticated
with check ((select private.is_admin()));
create policy "admin updates portfolio" on public.portfolio_projects for update to authenticated
using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes portfolio" on public.portfolio_projects for delete to authenticated
using ((select private.is_admin()));

insert into public.team_members(full_name,job_title,is_leadership,sort_order) values
('Neeraj Kumar Singh','Owner & Proprietor',true,1),
('Rani Devi','Senior Leads Executive & Head of Human Resources',true,2),
('Shrijee Singh','Managing Director & Business Relationship Executive',true,3),
('Arnav Singh','Vice President, Marketing & Development / Business Strategy Lead',true,4),
('Anshool Singh','Head of Sales & Client Relations',true,5),
('Manish Pandey','Senior Web Developer',false,1),
('Harid Paswan','Application Developer',false,2),
('Amit Saxena','Backend Developer',false,3),
('Priya Dwivedi','UI/UX Designer',false,4),
('Akshara Patel','Graphic & Visual Designer',false,5),
('Divya Singh','Social Media Executive',false,6),
('Mohit Yadav','Digital Marketing Executive',false,7),
('Rajnish Ranjan','Business Development Executive',false,8),
('Anita Singh','Human Resources Executive',false,9),
('Shivam Soni','Frontend Developer',false,10),
('Aditya Barode','Mobile App Developer',false,11),
('Tarandeep Singh','SEO & Content Executive',false,12),
('Kajal Agarwal','Client Support Executive',false,13),
('Dhruv Sharma','Software Tester & QA Executive',false,14),
('Suprit Raj','Technical Support Executive',false,15),
('Manvi Solanki','Content & Outreach Executive',false,16);
