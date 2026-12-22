drop policy if exists "active team public readable" on public.team_members;
create policy "team public active read" on public.team_members for select to anon
using (is_active);
create policy "team authenticated read" on public.team_members for select to authenticated
using (is_active or (select private.is_admin()));
drop policy if exists "profiles update own user" on public.profiles;
drop policy if exists "admin update profiles" on public.profiles;
create policy "profiles update own or admin" on public.profiles for update to authenticated
using (((select auth.uid()) = id and role = 'user') or (select private.is_admin()))
with check (((select auth.uid()) = id and role = 'user') or (select private.is_admin()));
