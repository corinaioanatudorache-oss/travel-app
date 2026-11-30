begin;

select plan(6);

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon","app_metadata":{}}', true);
select is(
  (select count(*)::integer from public.posts),
  0,
  'visitors cannot read unpublished example posts'
);
select throws_ok(
  $$
    insert into public.posts (
      translation_key, locale, slug, title, description, destination, region, category
    ) values (
      'f8a63e5d-c0ef-4906-8f33-33f4430d12fe',
      'en',
      'visitor-cannot-create',
      'No',
      'No',
      'No',
      'Europe',
      'No'
    )
  $$,
  '42501',
  null,
  'visitors cannot create posts'
);

reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"role":"authenticated","sub":"3d8e165e-2322-4625-96eb-c3a154560a78","app_metadata":{}}',
  true
);
select is(
  (select count(*)::integer from public.posts),
  0,
  'signed-in non-admin users cannot read unpublished drafts'
);
select throws_ok(
  $$
    insert into public.posts (
      translation_key, locale, slug, title, description, destination, region, category
    ) values (
      '32381b69-7d39-46c9-b770-63e98d15a4ba',
      'en',
      'reader-cannot-create',
      'No',
      'No',
      'No',
      'Europe',
      'No'
    )
  $$,
  '42501',
  null,
  'signed-in non-admin users cannot create posts'
);

reset role;
set local role authenticated;
select set_config(
  'request.jwt.claims',
  '{"role":"authenticated","sub":"3d8e165e-2322-4625-96eb-c3a154560a78","app_metadata":{"role":"admin"}}',
  true
);
select is(
  (select count(*)::integer from public.posts),
  4,
  'admins can view all seeded draft translations'
);
select lives_ok(
  $$
    insert into public.posts (
      translation_key, locale, slug, title, description, destination, region, category
    ) values (
      'd592d902-ce23-4d0b-a3b6-dab4f644f010',
      'en',
      'admin-can-create',
      'Admin draft',
      'A draft',
      'Kyoto',
      'Asia',
      'City guide'
    )
  $$,
  'admins can create drafts'
);

reset role;
select * from finish();
rollback;
