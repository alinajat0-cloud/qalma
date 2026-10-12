-- Prepared for a separate database rollout; never apply to production as part of preview deployment.
create function public.is_giving_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=auth.uid() and role='admin') $$;
create table public.giving_records (
 id text primary key,
 data jsonb not null,
 state text not null default 'draft' check(state in ('draft','pending_review','approved','published','withdrawn')),
 revision integer not null default 1,
 reviewed_by uuid references auth.users(id), reviewed_at timestamptz,
 updated_at timestamptz not null default now(),
 check(data->>'id'=id), check(data->>'state'=state),
 check(data->>'sourceUrl' ~ '^https://(www\.islamic-relief\.org\.uk|www\.unicef\.org\.uk)/[^?#]*$')
);
create table public.giving_review_events(id bigint generated always as identity primary key, record_id text not null references public.giving_records(id), actor uuid references auth.users(id), previous_state text, next_state text not null, revision integer not null, note text, happened_at timestamptz not null default now());
create function public.guard_giving_review() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if not public.is_giving_admin() then raise exception 'Admin approval required'; end if;
 if tg_op='INSERT' then
   if new.state <> 'draft' then raise exception 'New fundraiser must start as draft'; end if;
   new.revision:=1; new.reviewed_by:=null;new.reviewed_at:=null;
 else
   if new.data - 'state' - 'revision' - 'reviewNote' is distinct from old.data - 'state' - 'revision' - 'reviewNote' and new.state not in ('draft','pending_review') then raise exception 'Changed facts must return to review'; end if;
   if new.state<>old.state and not ((old.state='draft' and new.state='pending_review') or (old.state='pending_review' and new.state in ('draft','approved')) or (old.state='approved' and new.state in ('draft','published')) or (old.state='published' and new.state in ('draft','withdrawn')) or (old.state='withdrawn' and new.state='draft')) then raise exception 'Invalid review transition'; end if;
   new.revision:=old.revision+1;
   if new.state='approved' then new.reviewed_by:=auth.uid();new.reviewed_at:=now(); end if;
   if new.state in ('draft','pending_review') then new.reviewed_by:=null;new.reviewed_at:=null; end if;
 end if;
 if new.state in ('approved','published') then
   if coalesce(new.data->>'verification','')<>'official_source_checked' or coalesce(length(new.data->>'reviewNote'),0)<20 or new.data->>'lastVerified' is null or (new.data->>'lastVerified')::date<current_date-14 or (new.data->>'lastVerified')::date>current_date then raise exception 'Fresh verification and review note required'; end if;
   if new.data->>'dataMode'='live' then raise exception 'Live provider adapter is not enabled'; end if;
   if new.data->>'endDate' is not null and (new.data->>'endDate')::date<current_date then raise exception 'Appeal has ended'; end if;
   if new.reviewed_by is null then raise exception 'Human review required'; end if;
 end if;
 new.data:=jsonb_set(new.data,'{revision}',to_jsonb(new.revision));new.updated_at:=now();return new;
end $$;
create trigger guard_giving_review before insert or update on public.giving_records for each row execute function public.guard_giving_review();
create function public.audit_giving_review() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into public.giving_review_events(record_id,actor,previous_state,next_state,revision,note) values(new.id,auth.uid(),case when tg_op='INSERT' then null else old.state end,new.state,new.revision,new.data->>'reviewNote'); return new; end $$;
create trigger audit_giving_review after insert or update on public.giving_records for each row execute function public.audit_giving_review();
alter table public.giving_records enable row level security;
alter table public.giving_review_events enable row level security;
create policy public_giving on public.giving_records for select to anon,authenticated using(state='published' or public.is_giving_admin());
create policy admin_giving_insert on public.giving_records for insert to authenticated with check(public.is_giving_admin());
create policy admin_giving_update on public.giving_records for update to authenticated using(public.is_giving_admin()) with check(public.is_giving_admin());
create policy admin_giving_events on public.giving_review_events for select to authenticated using(public.is_giving_admin());
grant select on public.giving_records to anon,authenticated;
grant insert,update on public.giving_records to authenticated;
grant select on public.giving_review_events to authenticated;
-- Local learning is private by default; existing foundation tables already enforce owner-scoped learning RLS.
