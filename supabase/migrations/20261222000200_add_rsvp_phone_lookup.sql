-- Apply before publishing the page lookup feature.
-- Exposes only whether a phone has an RSVP; table SELECT remains blocked for anon.
create or replace function public.rsvp_phone_exists(phone_input text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when phone_input ~ '^09[0-9]{8}$' then exists (
      select 1
      from public.rsvp_submissions
      where phone = phone_input
    )
    else false
  end;
$$;

revoke all on function public.rsvp_phone_exists(text) from public;
grant execute on function public.rsvp_phone_exists(text) to anon;
