alter table public.profiles
add column saved_number integer;

comment on column public.profiles.saved_number is
'User-owned number saved from the frontend.';
