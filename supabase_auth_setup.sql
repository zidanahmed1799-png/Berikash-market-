-- Run this AFTER supabase_schema.sql in the Supabase SQL Editor.
-- Creates a buyer profile automatically after email signup. Seller status is not self-granted.

create or replace function public.handle_new_berikash_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role, preferred_language)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    'buyer',
    case when new.raw_user_meta_data ->> 'preferred_language' in ('en','am','om')
      then new.raw_user_meta_data ->> 'preferred_language' else 'en' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_berikash_auth_user_created on auth.users;
create trigger on_berikash_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_berikash_user();

-- Prevent a public client from promoting itself or another user to seller/admin.
create or replace function public.keep_berikash_role_server_managed()
returns trigger
language plpgsql
as $$
begin
  if auth.role() = 'service_role' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.role := 'buyer';
  else
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists berikash_profile_role_guard on public.profiles;
create trigger berikash_profile_role_guard
before insert or update of role on public.profiles
for each row execute procedure public.keep_berikash_role_server_managed();

-- NOTE: Users selecting Seller during signup are recorded as a request in auth metadata.
-- The profile remains buyer until a trusted admin workflow approves seller access.
