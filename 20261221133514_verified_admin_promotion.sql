create or replace function public.promote_verified_bindass_admin()
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();
begin
  if v_user is null then return false; end if;
  if exists(select 1 from auth.users u where u.id=v_user and lower(u.email)='work.neerajsingh09@gmail.com' and u.email_confirmed_at is not null and u.phone='+917321973617' and u.phone_confirmed_at is not null) then
    update public.profiles set role='admin',updated_at=now() where id=v_user;
    return true;
  end if;
  return false;
end; $$;
revoke all on function public.promote_verified_bindass_admin() from public, anon;
grant execute on function public.promote_verified_bindass_admin() to authenticated;
