create table if not exists public.portfolio_access_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  succeeded boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.portfolio_access_attempts enable row level security;
revoke all on public.portfolio_access_attempts from anon, authenticated;

create or replace function public.unlock_portfolio(p_password text)
returns table(title text, website_url text)
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_hash text; v_ok boolean := false;
begin
  if v_user is null then raise exception 'Authentication required'; end if;
  if (select count(*) from public.portfolio_access_attempts a where a.user_id=v_user and a.created_at>now()-interval '15 minutes' and not a.succeeded)>=5 then raise exception 'Too many attempts. Try again later.'; end if;
  select pg.password_hash into v_hash from public.portfolio_gate pg where pg.id=1;
  if v_hash is not null and p_password ~ '^[0-9]{20}$' then v_ok := (crypt(p_password,v_hash)=v_hash); end if;
  insert into public.portfolio_access_attempts(user_id,succeeded) values(v_user,v_ok);
  if not v_ok then raise exception 'Invalid portfolio password'; end if;
  return query select p.title,p.website_url from public.portfolio_projects p where p.is_published order by p.created_at desc;
end; $$;
revoke all on function public.unlock_portfolio(text) from public, anon;
grant execute on function public.unlock_portfolio(text) to authenticated;

create or replace function public.set_portfolio_password(p_password text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not (select private.is_admin()) then raise exception 'Administrator access required'; end if;
  if p_password !~ '^[0-9]{20}$' then raise exception 'Password must contain exactly 20 digits'; end if;
  insert into public.portfolio_gate(id,password_hash,updated_at) values(1,crypt(p_password,gen_salt('bf',12)),now())
  on conflict(id) do update set password_hash=excluded.password_hash,updated_at=now();
end; $$;
revoke all on function public.set_portfolio_password(text) from public, anon;
grant execute on function public.set_portfolio_password(text) to authenticated;

insert into public.portfolio_projects(title,website_url,is_published) values
('Gallabox','https://gallabox.com',true),('Essajees Atelier','https://essajeesatelier.com',true),('The Johri Jaipur','https://thejohrijaipur.com',true),('Captains Rest','https://captainsrest.com',true),('Masque Restaurant','https://masquerestaurant.com',true),('Subko Coffee','https://subko.coffee',true),('Le15','https://le15.com',true),('Cord Studio','https://cordstudio.in',true),('Beruru','https://beruru.com',true),('Daughter Earth','https://daughter.earth',true),('Postcard Resorts','https://postcardresorts.com',true),('SaffronStays','https://saffronstays.com',true),('Tree of Life Resorts','https://treeofliferesorts.com',true),('Bombay Sweet Shop','https://bombaysweetshop.com',true),('Nicobar','https://nicobar.com',true),('Bombay Shirts','https://bombayshirts.com',true),('No Nasties','https://nonasties.in',true),('Phool','https://phool.co',true),('Just Herbs','https://justherbs.in',true),('MagicTree','https://magictreep.com',true);
