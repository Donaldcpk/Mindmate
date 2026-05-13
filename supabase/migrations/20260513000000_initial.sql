-- MindMate HK initial schema (Supabase Postgres)

create extension if not exists "pgcrypto";

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  role text not null default 'elder' check (role in ('elder', 'student', 'guardian')),
  locale text not null default 'zh-HK',
  created_at timestamptz not null default now()
);

create table public.guardian_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  guardian_email text,
  guardian_phone text,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  mode text not null check (mode in ('elder', 'student')),
  title text,
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create table public.crisis_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  kind text not null check (kind in ('fraud', 'distress')),
  summary text,
  user_message_snippet text,
  created_at timestamptz not null default now(),
  notified_at timestamptz
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.guardian_contacts enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.crisis_events enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "guardian_contacts_select_own"
  on public.guardian_contacts for select
  using (auth.uid() = user_id);

create policy "guardian_contacts_insert_own"
  on public.guardian_contacts for insert
  with check (auth.uid() = user_id);

create policy "guardian_contacts_update_own"
  on public.guardian_contacts for update
  using (auth.uid() = user_id);

create policy "guardian_contacts_delete_own"
  on public.guardian_contacts for delete
  using (auth.uid() = user_id);

create policy "conversations_select_own"
  on public.conversations for select
  using (auth.uid() = user_id);

create policy "conversations_insert_own"
  on public.conversations for insert
  with check (auth.uid() = user_id);

create policy "conversations_update_own"
  on public.conversations for update
  using (auth.uid() = user_id);

create policy "conversations_delete_own"
  on public.conversations for delete
  using (auth.uid() = user_id);

create policy "messages_select_via_conversation"
  on public.messages for select
  using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

create policy "messages_insert_via_conversation"
  on public.messages for insert
  with check (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id and c.user_id = auth.uid()
    )
  );

-- crisis_events：僅 service_role（伺服端）寫入；不開放給 anon/authenticated 讀寫
