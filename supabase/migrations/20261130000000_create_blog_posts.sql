create type public.post_locale as enum ('en', 'ro');
create type public.post_region as enum ('Europe', 'Asia', 'The Americas');

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  translation_key uuid not null,
  locale public.post_locale not null,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 1 and 160),
  description text not null check (char_length(description) between 1 and 320),
  destination text not null check (char_length(destination) between 1 and 100),
  region public.post_region not null,
  category text not null check (char_length(category) between 1 and 80),
  body_markdown text not null default '' check (char_length(body_markdown) <= 100000),
  cover_image_url text not null default '',
  cover_image_alt text not null default '',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (locale, slug),
  unique (translation_key, locale),
  check (not is_published or published_at is not null),
  check (
    cover_image_url = ''
    or cover_image_url ~ '^https://'
  )
);

create index posts_published_locale_date_idx
  on public.posts (locale, published_at desc)
  where is_published;

create index posts_translation_key_idx
  on public.posts (translation_key);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger posts_set_updated_at
before update on public.posts
for each row execute function public.set_updated_at();

alter table public.posts enable row level security;
revoke all on table public.posts from anon, authenticated;
grant select on table public.posts to anon;
grant select, insert, update, delete on table public.posts to authenticated;

create policy "Visitors can read published posts"
on public.posts for select
to anon, authenticated
using (
  (
    is_published
    and published_at <= now()
  )
  or (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin')
);

create policy "Admins can create posts"
on public.posts for insert
to authenticated
with check (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

create policy "Admins can update posts"
on public.posts for update
to authenticated
using (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin')
with check (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

create policy "Admins can delete posts"
on public.posts for delete
to authenticated
using (auth.jwt() -> 'app_metadata' ->> 'role' = 'admin');

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'blog-images',
  'blog-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
);

create policy "Admins can upload blog images"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'blog-images'
  and auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);

create policy "Admins can delete blog images"
on storage.objects for delete
to authenticated
using (
  bucket_id = 'blog-images'
  and auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
);
