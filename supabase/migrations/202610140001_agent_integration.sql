-- Apply only to a reviewed preview database first. No production migration is automatic.
create table public.agent_review_queue (
 id text primary key,
 kind text not null check(kind in ('source','article','glossary')),
 data jsonb not null,
 discovery_reason text not null,
 state text not null default 'discovered' check(state in ('discovered','needs_review','approved','rejected','indexed','published')),
 revision integer not null default 1,
 reviewed_by uuid references auth.users(id), reviewed_at timestamptz, review_note text not null default '',
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create function public.guard_agent_review() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not public.is_content_editor() then raise exception 'Editor identity required'; end if;
 if tg_op='INSERT' then
  if new.state not in ('discovered','needs_review') then raise exception 'Review required'; end if;
  new.reviewed_by=null;new.reviewed_at=null;new.revision=1;
 else
  if new.data is distinct from old.data and new.state<>'needs_review' then raise exception 'Edits require renewed review'; end if;
  if new.state<>old.state and not ((old.state='discovered' and new.state='needs_review') or (old.state='needs_review' and new.state in ('approved','rejected')) or (old.state='approved' and new.state in ('indexed','needs_review')) or (old.state='indexed' and new.state in ('published','needs_review')) or (old.state in ('published','rejected') and new.state='needs_review')) then raise exception 'Invalid review transition'; end if;
  new.revision=old.revision+1;new.reviewed_by=old.reviewed_by;new.reviewed_at=old.reviewed_at;
  if new.state='approved' and old.state<>new.state then
   if length(trim(new.review_note))<20 then raise exception 'Explain source verification before approving'; end if;
   new.reviewed_by=auth.uid();new.reviewed_at=now();
  elsif new.state='needs_review' then new.reviewed_by=null;new.reviewed_at=null;
  end if;
 end if;
 if new.state in ('approved','indexed','published') and new.reviewed_by is null then raise exception 'Human approval required'; end if;
 new.updated_at=now();return new;
end $$;
create trigger guard_agent_review before insert or update on public.agent_review_queue for each row execute function public.guard_agent_review();
alter table public.agent_review_queue enable row level security;
create policy editors_queue on public.agent_review_queue for all to authenticated using(public.is_content_editor()) with check(public.is_content_editor());
grant select,insert,update on public.agent_review_queue to authenticated;

create table public.agent_request_limits(user_id uuid references auth.users(id),day date,requests integer not null default 0,window_start timestamptz not null default now(),window_requests integer not null default 0,primary key(user_id,day));
alter table public.agent_request_limits enable row level security;
-- Fixed conservative reservation: <=30 calls/day/user, each already bounded by agent token limits.
create function public.reserve_agent_request(agent_task text) returns boolean language plpgsql security definer set search_path='' as $$
declare used integer; total_used integer;
begin
 if auth.uid() is null or agent_task not in ('ask','tutor','research','ingestion') then return false; end if;
 -- Serialize reservations to enforce a deployment-wide ceiling as well as per-user quotas.
 perform pg_advisory_xact_lock(7142026);
 select coalesce(sum(requests),0) into total_used from public.agent_request_limits where day=current_date;
 if total_used>=500 then return false; end if;
 insert into public.agent_request_limits(user_id,day,requests,window_requests) values(auth.uid(),current_date,1,1)
 on conflict(user_id,day) do update set requests=public.agent_request_limits.requests+1,
 window_start=case when public.agent_request_limits.window_start < now()-interval '1 minute' then now() else public.agent_request_limits.window_start end,
 window_requests=case when public.agent_request_limits.window_start < now()-interval '1 minute' then 1 else public.agent_request_limits.window_requests+1 end
 where public.agent_request_limits.requests<30 and (public.agent_request_limits.window_start < now()-interval '1 minute' or public.agent_request_limits.window_requests<4) returning requests into used;
 return used is not null;
end $$;
revoke all on function public.reserve_agent_request(text) from public,anon;
grant execute on function public.reserve_agent_request(text) to authenticated;

create table public.trusted_agent_answers (
 question_key text primary key, answer jsonb not null, source_revision text not null,
 reviewed_by uuid not null references auth.users(id),reviewed_at timestamptz not null default now(),expires_at timestamptz not null
);
alter table public.trusted_agent_answers enable row level security;
create policy trusted_answer_read on public.trusted_agent_answers for select to anon,authenticated using(expires_at>now());
create policy trusted_answer_edit on public.trusted_agent_answers for all to authenticated using(public.is_content_editor()) with check(public.is_content_editor() and reviewed_by=auth.uid());
grant select on public.trusted_agent_answers to anon,authenticated;
grant insert,update,delete on public.trusted_agent_answers to authenticated;

-- Append-only editorial provenance. Readers cannot access draft history.
create table public.agent_review_events (
 id bigint generated always as identity primary key,
 record_id text not null references public.agent_review_queue(id),
 actor uuid not null references auth.users(id),
 previous_state text, next_state text not null, revision integer not null,
 note text not null, created_at timestamptz not null default now()
);
alter table public.agent_review_events enable row level security;
create policy editor_events_read on public.agent_review_events for select to authenticated using(public.is_content_editor());
grant select on public.agent_review_events to authenticated;
create function public.audit_agent_review() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.agent_review_events(record_id,actor,previous_state,next_state,revision,note)
 values(new.id,auth.uid(),case when tg_op='UPDATE' then old.state else null end,new.state,new.revision,new.review_note);
 return new;
end $$;
create trigger audit_agent_review after insert or update on public.agent_review_queue for each row execute function public.audit_agent_review();
