-- Prepared for a future authenticated editorial service. NOT applied to production.
-- The public preview uses versioned JSON; importing metadata never publishes it.
create type public.content_source_kind as enum ('PRIMARY','TRADITIONAL_SCHOLARSHIP','ACADEMIC_SCHOLARSHIP','CONTEMPORARY_ISLAMIC_RESEARCH','INDEPENDENT_COMMENTARY','PUBLIC_DISCUSSION','QALMA_COMMUNITY');
create type public.editorial_state as enum ('draft','pending_review','approved','published','rejected');
create table public.content_sources (
 id text primary key check(id ~ '^[a-z0-9-]+$'),
 source_type public.content_source_kind not null,
 author text not null, institution text not null, title text not null,
 url text not null unique check(url ~ '^https://[^/@[:space:]]+(/|$)'),
 doi text unique, verse text unique,
 published_at text, license_type text not null default 'unknown', license_url text,
 perspective_label text not null, tradition_label text, school_label text,
 peer_reviewed boolean, open_access boolean,
 authority_level smallint not null check(authority_level between 1 and 7),
 verification_status text not null default 'unverified' check(verification_status in ('unverified','metadata_checked')),
 last_verified_at timestamptz,
 provenance jsonb not null,
 hadith jsonb,
 state public.editorial_state not null default 'draft',
 reviewed_by uuid references public.users(id), reviewed_at timestamptz,
 revision integer not null default 1,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(state not in ('approved','published') or (reviewed_by is not null and reviewed_at is not null)),
 check(hadith is null or hadith->>'grading' is null or hadith->>'grader' is not null)
);
create table public.content_editorials (
 id text primary key,
 topic_slug text not null, title text not null,
 content_type text not null check(content_type in ('Qalma Brief','Research Spotlight','Scholarly Perspective','Historical Debate','From the Wider Discussion')),
 overview text not null, sections jsonb not null, discussion_prompt text not null,
 state public.editorial_state not null default 'draft',
 reviewed_by uuid references public.users(id), reviewed_at timestamptz,
 revision integer not null default 1,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 check(state not in ('approved','published') or (reviewed_by is not null and reviewed_at is not null))
);
create table public.content_citations (
 editorial_id text not null references public.content_editorials(id) on delete cascade,
 source_id text not null references public.content_sources(id),
 primary key(editorial_id,source_id)
);
create table public.content_review_events (
 id uuid primary key default gen_random_uuid(),
 record_table text not null, record_id text not null, revision integer not null,
 from_state public.editorial_state, to_state public.editorial_state not null,
 actor uuid references public.users(id), occurred_at timestamptz not null default now()
);
create function public.is_content_editor() returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.user_roles where user_id=auth.uid() and role in ('admin','moderator'));
$$;
revoke all on function public.is_content_editor() from public;
grant execute on function public.is_content_editor() to authenticated;
create function public.guard_editorial_transition() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_OP='INSERT' then
  if new.state not in ('draft','pending_review') then raise exception 'New records require editorial review'; end if;
  new.reviewed_by=null; new.reviewed_at=null; new.revision=1;
 else
  if (to_jsonb(new)-array['state','reviewed_by','reviewed_at','revision','updated_at']) is distinct from (to_jsonb(old)-array['state','reviewed_by','reviewed_at','revision','updated_at']) then
   if new.state not in ('draft','pending_review') then raise exception 'Content edits require renewed review'; end if;
   new.revision=old.revision+1; new.reviewed_by=null; new.reviewed_at=null;
  else new.revision=old.revision; end if;
  if new.state<>old.state then
   if not ((old.state='draft' and new.state='pending_review') or (old.state='pending_review' and new.state in ('approved','rejected')) or (old.state='approved' and new.state in ('published','draft')) or (old.state in ('published','rejected') and new.state='draft')) then raise exception 'Invalid editorial transition'; end if;
   if new.state in ('approved','rejected') then
    if not public.is_content_editor() then raise exception 'Human editor identity required'; end if;
    new.reviewed_by=auth.uid();new.reviewed_at=now();
   elsif new.state='draft' then new.reviewed_by=null;new.reviewed_at=null;
   else new.reviewed_by=old.reviewed_by;new.reviewed_at=old.reviewed_at;
   end if;
  elsif new.state in ('approved','published') then new.reviewed_by=old.reviewed_by;new.reviewed_at=old.reviewed_at;
  end if;
 end if;
 new.updated_at=now();return new;
end;$$;
create function public.record_editorial_event() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_OP='INSERT' then
  insert into public.content_review_events(record_table,record_id,revision,to_state,actor) values(TG_TABLE_NAME,new.id,new.revision,new.state,auth.uid());
 elsif old.state<>new.state or old.revision<>new.revision then
  insert into public.content_review_events(record_table,record_id,revision,from_state,to_state,actor) values(TG_TABLE_NAME,new.id,new.revision,old.state,new.state,auth.uid());
 end if;return new;
end;$$;
create trigger source_workflow before insert or update on public.content_sources for each row execute function public.guard_editorial_transition();
create trigger editorial_workflow before insert or update on public.content_editorials for each row execute function public.guard_editorial_transition();
create trigger source_audit after insert or update on public.content_sources for each row execute function public.record_editorial_event();
create trigger editorial_audit after insert or update on public.content_editorials for each row execute function public.record_editorial_event();
create function public.guard_editorial_publication() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.state='published' then
  if not exists(select 1 from public.content_citations where editorial_id=new.id) then raise exception 'Citations required'; end if;
  if exists(select 1 from public.content_citations c join public.content_sources s on s.id=c.source_id where c.editorial_id=new.id and s.state<>'published') then raise exception 'All cited sources must be published'; end if;
 end if;return new;
end;$$;
create trigger editorial_publication before update on public.content_editorials for each row execute function public.guard_editorial_publication();
-- Citation edits cannot silently change a reviewed article.
create function public.guard_citation_edit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if TG_OP<>'INSERT' and exists(select 1 from public.content_editorials where id=old.editorial_id and state in ('approved','published')) then raise exception 'Return editorial to draft before editing citations'; end if;
 if TG_OP<>'DELETE' and exists(select 1 from public.content_editorials where id=new.editorial_id and state in ('approved','published')) then raise exception 'Return editorial to draft before editing citations'; end if;
 if TG_OP='DELETE' then return old;else return new;end if;
end;$$;
create trigger citation_workflow before insert or update or delete on public.content_citations for each row execute function public.guard_citation_edit();
alter table public.content_sources enable row level security;
alter table public.content_editorials enable row level security;
alter table public.content_citations enable row level security;
alter table public.content_review_events enable row level security;
grant select on public.content_sources,public.content_editorials,public.content_citations to anon,authenticated;
grant insert,update,delete on public.content_sources,public.content_editorials,public.content_citations to authenticated;
grant select on public.content_review_events to authenticated;
create policy sources_public on public.content_sources for select using(state='published');
create function public.content_citations_ready(editorial_key text) returns boolean language sql stable security definer set search_path='' as $$
 select not exists(select 1 from public.content_citations c join public.content_sources s on s.id=c.source_id where c.editorial_id=editorial_key and s.state<>'published');
$$;
revoke all on function public.content_citations_ready(text) from public;
grant execute on function public.content_citations_ready(text) to anon,authenticated;
create policy editorials_public on public.content_editorials for select using(state='published' and public.content_citations_ready(id));
create policy citations_public on public.content_citations for select using(exists(select 1 from public.content_editorials e where e.id=editorial_id and e.state='published'));
create policy source_editors on public.content_sources for all to authenticated using(public.is_content_editor()) with check(public.is_content_editor());
create policy editorial_editors on public.content_editorials for all to authenticated using(public.is_content_editor()) with check(public.is_content_editor());
create policy citation_editors on public.content_citations for all to authenticated using(public.is_content_editor()) with check(public.is_content_editor());
create policy reviews_editors on public.content_review_events for select to authenticated using(public.is_content_editor());
