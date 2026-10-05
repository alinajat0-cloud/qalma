-- Qalamdan foundation. Auth is supplied by Supabase; editorial writes require
-- a trusted server or migration role. Never ship the service-role key to a client.
create type public.source_category as enum ('QURAN','HADITH','TAFSIR','FIQH','THEOLOGY','MODERN_SCHOLAR','ACADEMIC','HISTORICAL','COMMUNITY');
create type public.membership_status as enum ('free','plus','beta_unlocked');
create type public.moderation_status as enum ('approved','review_required','rejected','removed');
create type public.learning_state as enum ('seen','learned','needs_review','mastered');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.profiles (
  id uuid primary key references public.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 60),
  bio text not null default '' check (char_length(bio) <= 500),
  avatar_path text, interests text[] not null default '{}', expertise_labels text[] not null default '{}',
  is_public boolean not null default false, onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.user_roles (
  user_id uuid primary key references public.users(id) on delete cascade,
  role text not null default 'member' check(role in ('member','moderator','admin')),
  suspended_until timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), user_id uuid unique not null references public.users(id) on delete cascade,
  status public.membership_status not null default 'beta_unlocked',
  stripe_customer_id text unique, stripe_subscription_id text unique,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.traditions (
  id uuid primary key default gen_random_uuid(), name text unique not null, description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.schools_of_thought (
  id uuid primary key default gen_random_uuid(), tradition_id uuid references public.traditions(id), name text unique not null, description text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.historical_periods (
  id uuid primary key default gen_random_uuid(), name text not null, start_year integer, end_year integer,
  check(end_year is null or start_year is null or end_year >= start_year),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.people (
  id uuid primary key default gen_random_uuid(), name text not null, biography text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.scholars (
  id uuid primary key default gen_random_uuid(), person_id uuid references public.people(id), name text not null,
  school_id uuid references public.schools_of_thought(id), biography text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.books (
  id uuid primary key default gen_random_uuid(), title text not null, author_id uuid references public.scholars(id), publication_year integer,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.topics (
  id uuid primary key default gen_random_uuid(), slug text unique not null, title text not null, category text not null,
  introduction text not null default '', is_published boolean not null default false,
  is_development_seed boolean not null default false,
  search_document tsvector generated always as (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(introduction,''))) stored,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.sources (
  id uuid primary key default gen_random_uuid(), category public.source_category not null, title text not null,
  reference text not null, author_id uuid references public.scholars(id), book_id uuid references public.books(id),
  source_url text check(source_url is null or source_url ~ '^https://'),
  content text, attribution text, verified_at timestamptz, is_published boolean not null default false,
  is_development_seed boolean not null default false,
  check(content is null or (verified_at is not null and attribution is not null)),
  search_document tsvector generated always as (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(reference,''))) stored,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.quran_verses (
  id uuid primary key default gen_random_uuid(), source_id uuid unique not null references public.sources(id) on delete cascade,
  surah integer not null check(surah between 1 and 114), ayah integer not null check(ayah between 1 and 286),
  arabic text, translation text, translation_author text, provider text, verified_at timestamptz,
  check((arabic is null and translation is null) or (provider is not null and verified_at is not null)),
  check(translation is null or translation_author is not null), unique(surah, ayah, translation_author),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.hadiths (
  id uuid primary key default gen_random_uuid(), source_id uuid unique not null references public.sources(id) on delete cascade,
  collection text not null, book text, number text not null, grading text, grading_attribution text,
  arabic text, translation text, translation_author text, provider text, verified_at timestamptz,
  check((arabic is null and translation is null) or (provider is not null and verified_at is not null)),
  check(translation is null or translation_author is not null), check(grading is null or grading_attribution is not null),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.topic_relations (
  topic_id uuid not null references public.topics(id) on delete cascade,
  related_topic_id uuid not null references public.topics(id) on delete cascade,
  relation text not null default 'related', primary key(topic_id, related_topic_id), check(topic_id <> related_topic_id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.topic_sources (
  topic_id uuid not null references public.topics(id) on delete cascade, source_id uuid not null references public.sources(id) on delete cascade,
  context text, primary key(topic_id, source_id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.topic_scholars (
  topic_id uuid not null references public.topics(id) on delete cascade, scholar_id uuid not null references public.scholars(id) on delete cascade,
  primary key(topic_id, scholar_id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.topic_books (
  topic_id uuid not null references public.topics(id) on delete cascade, book_id uuid not null references public.books(id) on delete cascade,
  primary key(topic_id, book_id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.topic_schools (
  topic_id uuid not null references public.topics(id) on delete cascade, school_id uuid not null references public.schools_of_thought(id) on delete cascade,
  primary key(topic_id, school_id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.topic_periods (
  topic_id uuid not null references public.topics(id) on delete cascade, period_id uuid not null references public.historical_periods(id) on delete cascade,
  primary key(topic_id, period_id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.posts (
  id uuid primary key default gen_random_uuid(), author_id uuid not null references public.users(id), topic_id uuid references public.topics(id),
  type text not null check(type in ('discussion','essay')), title text not null check(char_length(title) between 5 and 200),
  body text not null check(char_length(body) between 10 and 60000), status public.moderation_status not null default 'review_required',
  deleted_at timestamptz, search_document tsvector generated always as (to_tsvector('english', title || ' ' || body)) stored,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.post_sources (
  post_id uuid not null references public.posts(id) on delete cascade, source_id uuid not null references public.sources(id), primary key(post_id, source_id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.comments (
  id uuid primary key default gen_random_uuid(), post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.users(id), parent_id uuid, body text not null check(char_length(body) between 1 and 10000),
  status public.moderation_status not null default 'review_required', deleted_at timestamptz,
  unique(id, post_id), foreign key(parent_id, post_id) references public.comments(id, post_id), check(parent_id is distinct from id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.votes (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade, comment_id uuid references public.comments(id) on delete cascade,
  check(num_nonnulls(post_id,comment_id)=1), unique(user_id,post_id), unique(user_id,comment_id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.follows (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  author_id uuid references public.users(id) on delete cascade, topic_id uuid references public.topics(id) on delete cascade,
  check(num_nonnulls(author_id,topic_id)=1), check(author_id is distinct from user_id), unique(user_id,author_id), unique(user_id,topic_id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade, title text not null default 'New question',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ai_messages (
  id uuid primary key default gen_random_uuid(), conversation_id uuid not null references public.ai_conversations(id) on delete cascade,
  role text not null check(role in ('user','assistant')), content text not null, structured_content jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ai_sources (
  message_id uuid not null references public.ai_messages(id) on delete cascade, source_id uuid not null references public.sources(id),
  primary key(message_id, source_id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.ai_usage (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  message_id uuid references public.ai_messages(id) on delete set null, provider text not null, model text not null,
  input_tokens integer not null default 0 check(input_tokens>=0), output_tokens integer not null default 0 check(output_tokens>=0),
  estimated_cost_usd numeric(12,8) not null default 0 check(estimated_cost_usd>=0), latency_ms integer check(latency_ms>=0),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.collections (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  name text not null check(char_length(name) between 1 and 100), description text, is_public boolean not null default false,
  unique(id,user_id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.saved_items (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  source_id uuid references public.sources(id), topic_id uuid references public.topics(id), post_id uuid references public.posts(id), message_id uuid references public.ai_messages(id),
  note text not null default '' check(char_length(note)<=10000), check(num_nonnulls(source_id,topic_id,post_id,message_id)=1),
  unique(id,user_id), unique(user_id,source_id), unique(user_id,topic_id), unique(user_id,post_id), unique(user_id,message_id),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.collection_items (
  collection_id uuid not null, saved_item_id uuid not null, user_id uuid not null references public.users(id) on delete cascade,
  foreign key(collection_id,user_id) references public.collections(id,user_id) on delete cascade,
  foreign key(saved_item_id,user_id) references public.saved_items(id,user_id) on delete cascade,
  primary key(collection_id,saved_item_id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.learning_progress (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade, topic_id uuid not null references public.topics(id),
  state public.learning_state not null default 'seen', review_due_at timestamptz, interval_days integer not null default 1 check(interval_days>0),
  unique(user_id,topic_id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.quizzes (
  id uuid primary key default gen_random_uuid(), topic_id uuid not null references public.topics(id), title text not null,
  is_published boolean not null default false, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(), quiz_id uuid not null references public.quizzes(id) on delete cascade,
  kind text not null check(kind in ('short_answer','multiple_choice','reflection')), prompt text not null, choices jsonb, answer jsonb not null,
  source_id uuid references public.sources(id), position integer not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id) on delete cascade,
  quiz_id uuid not null references public.quizzes(id), answers jsonb not null default '{}', score numeric check(score between 0 and 1),
  completed_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.reports (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id),
  post_id uuid references public.posts(id), comment_id uuid references public.comments(id), check(num_nonnulls(post_id,comment_id)=1),
  reason text not null check(char_length(reason) between 5 and 2000), resolved_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(), moderator_id uuid not null references public.users(id),
  target_user_id uuid references public.users(id), post_id uuid references public.posts(id), comment_id uuid references public.comments(id), report_id uuid references public.reports(id),
  action text not null check(action in ('approve','reject','remove','warn','suspend')), reason text not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.appeals (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.users(id),
  moderation_action_id uuid not null references public.moderation_actions(id), reason text not null,
  status text not null default 'pending' check(status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create index topics_search_idx on public.topics using gin(search_document);
create index sources_search_idx on public.sources using gin(search_document);
create index posts_search_idx on public.posts using gin(search_document);
create index posts_feed_idx on public.posts(topic_id, created_at desc) where status='approved' and deleted_at is null;
create index comments_post_idx on public.comments(post_id, created_at);
create index learning_review_idx on public.learning_progress(user_id, review_due_at);
create index ai_messages_conversation_idx on public.ai_messages(conversation_id, created_at);
create index ai_usage_user_idx on public.ai_usage(user_id, created_at desc);
create index saved_items_user_idx on public.saved_items(user_id, created_at desc);
create index reports_unresolved_idx on public.reports(created_at) where resolved_at is null;
create index topic_sources_reverse_idx on public.topic_sources(source_id);
create index topic_relations_reverse_idx on public.topic_relations(related_topic_id);

create function public.touch_updated_at() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end; $$;
create function public.bootstrap_user() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.users(id) values(new.id);
  insert into public.profiles(id, display_name) values(new.id,
    case when char_length(trim(coalesce(new.raw_user_meta_data->>'display_name',''))) between 2 and 60
    then trim(new.raw_user_meta_data->>'display_name') else 'Reader' end);
  insert into public.user_roles(user_id) values(new.id);
  insert into public.subscriptions(user_id,status) values(new.id,'beta_unlocked');
  return new;
end; $$;
revoke all on function public.bootstrap_user() from public;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.bootstrap_user();

-- Enable RLS on every table. Future-phase writes are denied until the relevant
-- validated service/moderation boundary is implemented; grants do not bypass RLS.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname='public' loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',t);
    execute format('grant select on public.%I to anon, authenticated',t);
    execute format('grant insert,update,delete on public.%I to authenticated',t);
  end loop;
end $$;

create policy own_user on public.users for select to authenticated using(id=(select auth.uid()));
create policy profile_read on public.profiles for select using(is_public or id=(select auth.uid()));
create policy profile_update on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
create policy own_role on public.user_roles for select to authenticated using(user_id=(select auth.uid()));
create policy own_subscription on public.subscriptions for select to authenticated using(user_id=(select auth.uid()));
create policy topic_read on public.topics for select using(is_published);
create policy source_read on public.sources for select using(is_published);
create policy quran_read on public.quran_verses for select using(exists(select 1 from public.sources s where s.id=source_id and s.is_published));
create policy hadith_read on public.hadiths for select using(exists(select 1 from public.sources s where s.id=source_id and s.is_published));

do $$ declare t text; begin
  foreach t in array array['traditions','schools_of_thought','historical_periods','people','scholars','books'] loop
    execute format('create policy reference_read on public.%I for select using(true)',t);
  end loop;
  foreach t in array array['topic_sources','topic_scholars','topic_books','topic_schools','topic_periods'] loop
    execute format('create policy topic_link_read on public.%I for select using(exists(select 1 from public.topics t where t.id=topic_id and t.is_published))',t);
  end loop;
  foreach t in array array['collections','saved_items','collection_items','learning_progress','ai_conversations'] loop
    execute format('create policy owner_access on public.%I for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()))',t);
  end loop;
  foreach t in array array['votes','follows','quiz_attempts','ai_usage','reports','appeals'] loop
    execute format('create policy owner_read on public.%I for select to authenticated using(user_id=(select auth.uid()))',t);
  end loop;
end $$;
create policy topic_relation_read on public.topic_relations for select using(
  exists(select 1 from public.topics t where t.id=topic_id and t.is_published) and
  exists(select 1 from public.topics t where t.id=related_topic_id and t.is_published));
create policy posts_read on public.posts for select using((status='approved' and deleted_at is null) or author_id=(select auth.uid()));
create policy post_sources_read on public.post_sources for select using(exists(select 1 from public.posts p where p.id=post_id and p.status='approved' and p.deleted_at is null));
create policy comments_read on public.comments for select using(author_id=(select auth.uid()) or (status='approved' and deleted_at is null and exists(select 1 from public.posts p where p.id=post_id and p.status='approved' and p.deleted_at is null)));
create policy messages_read on public.ai_messages for select to authenticated using(exists(select 1 from public.ai_conversations c where c.id=conversation_id and c.user_id=(select auth.uid())));
create policy ai_sources_read on public.ai_sources for select to authenticated using(exists(select 1 from public.ai_messages m join public.ai_conversations c on c.id=m.conversation_id where m.id=message_id and c.user_id=(select auth.uid())));
create policy quizzes_read on public.quizzes for select using(is_published);
-- Quiz answers and moderation records deliberately have no client policies.
-- Evaluation and moderator access will use server-authorized services.

-- A private assistant message can only be saved by its conversation owner.
create policy saved_message_owner on public.saved_items as restrictive for all to authenticated
using(message_id is null or exists(select 1 from public.ai_messages m join public.ai_conversations c on c.id=m.conversation_id where m.id=message_id and c.user_id=(select auth.uid())))
with check(message_id is null or exists(select 1 from public.ai_messages m join public.ai_conversations c on c.id=m.conversation_id where m.id=message_id and c.user_id=(select auth.uid())));
create policy source_link_published on public.topic_sources as restrictive for select
using(exists(select 1 from public.sources s where s.id=source_id and s.is_published));
