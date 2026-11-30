-- Run in the Supabase SQL Editor after creating the administrator in Auth.
-- Replace this value with the exact email address of that existing user.
do $$
declare
  target_email text := 'admin@example.com';
  target_user_id uuid;
begin
  select id
  into strict target_user_id
  from auth.users
  where email = target_email;

  update auth.users
  set raw_app_meta_data =
    coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
  where id = target_user_id;
end
$$;
