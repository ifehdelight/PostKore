-- PostKore initial schema
-- This migration intentionally excludes Content Series and AI video generation.

create extension if not exists pgcrypto;

-- Core identity and workspace isolation
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  handle text not null default '',
  bio text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'My workspace',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'member', 'viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

insert into public.workspace_members (workspace_id, user_id, role)
select id, owner_user_id, 'owner' from public.workspaces
on conflict (workspace_id, user_id) do nothing;

-- Campaigns and posts
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null default '',
  central_message text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  campaign_id uuid references public.campaigns(id) on delete set null,
  workflow text not null default 'create_for_me'
    check (workflow in ('create_for_me', 'help_me_write', 'work_with_ideas')),
  title text not null default '',
  original_text text not null default '',
  source_text text,
  audience_or_goal text not null default '',
  tone_or_format text not null default '',
  use_writing_voice boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.post_versions (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  platform text not null
    check (platform in ('x', 'linkedin', 'facebook_pages', 'instagram_professional', 'threads')),
  content_text text not null default '',
  status text not null default 'draft'
    check (status in ('draft', 'approved', 'scheduled', 'published', 'failed')),
  approved_at timestamptz,
  approved_text_snapshot text,
  approved_by uuid references auth.users(id) on delete set null,
  scheduled_for timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (post_id, platform),
  check (
    approved_at is null
    or approved_text_snapshot is not null
  )
);

-- Defense in depth for docs/05 section 8.2: editing approved or scheduled
-- content immediately invalidates that version approval.
create or replace function public.clear_post_version_approval_on_edit()
returns trigger
language plpgsql
as $$
begin
  if NEW.content_text is distinct from OLD.content_text
     and (OLD.approved_at is not null or OLD.status in ('approved', 'scheduled')) then
    NEW.approved_at := null;
    NEW.approved_text_snapshot := null;
    NEW.approved_by := null;
    NEW.scheduled_for := null;
    NEW.status := 'draft';
  end if;
  NEW.updated_at := now();
  return NEW;
end;
$$;

drop trigger if exists post_versions_clear_approval_on_edit on public.post_versions;
create trigger post_versions_clear_approval_on_edit
before update of content_text on public.post_versions
for each row execute function public.clear_post_version_approval_on_edit();

-- Persona, learning consent, and brand profile
create table if not exists public.persona_settings (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references public.workspaces(id) on delete cascade,
  tone_style text not null default '',
  writing_notes text not null default '',
  avoid_phrases text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.persona_memories (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  category text not null
    check (category in (
      'Identity and Background', 'Writing Style', 'Content Interests',
      'Preferences and Restrictions', 'Audience and Goals', 'Learned Behaviour'
    )),
  text text not null default '',
  source text not null default 'user_added'
    check (source in ('explicit', 'observed', 'inferred')),
  confidence text not null default 'Confirmed'
    check (confidence in ('Confirmed', 'High', 'Medium', 'Low')),
  evidence text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.persona_suggestions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  category text not null
    check (category in (
      'Identity and Background', 'Writing Style', 'Content Interests',
      'Preferences and Restrictions', 'Audience and Goals', 'Learned Behaviour'
    )),
  text text not null default '',
  source text not null default '',
  confidence text not null default 'Medium'
    check (confidence in ('High', 'Medium', 'Low')),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'dismissed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.learning_consent (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  personal_learning boolean not null default false,
  collective_learning boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_profiles (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references public.workspaces(id) on delete cascade,
  brand_name text not null default '',
  identity_summary text not null default '',
  brand_voice text not null default '',
  target_audience text not null default '',
  platform_preferences jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_resources (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  label text not null default '',
  value text not null default '',
  added_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brand_writing_examples (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null default '',
  text text not null default '',
  added_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Media and connections. OAuth access and refresh tokens are never stored
-- in plaintext in this table.
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  storage_path text not null,
  original_filename text not null default '',
  kind text not null check (kind in ('image', 'video')),
  mime_type text not null default '',
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  source text not null default 'upload' check (source in ('upload', 'google_drive')),
  created_at timestamptz not null default now(),
  unique (workspace_id, storage_path)
);

create table if not exists public.post_media_links (
  post_id uuid not null references public.posts(id) on delete cascade,
  media_asset_id uuid not null references public.media_assets(id) on delete cascade,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (post_id, media_asset_id)
);

create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  provider text not null,
  kind text not null
    check (kind in ('social_publishing', 'developer_source', 'media_import')),
  account_label text not null default '',
  status text not null default 'disconnected'
    check (status in ('disconnected', 'connected', 'reconnect_required')),
  granted_scopes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, provider, kind)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  type text not null default 'info',
  title text not null default '',
  body text not null default '',
  target_route text not null default '/app/home',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notification_preferences (
  workspace_id uuid primary key references public.workspaces(id) on delete cascade,
  approval_reminders boolean not null default true,
  schedule_updates boolean not null default true,
  account_alerts boolean not null default true,
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_profiles_handle on public.profiles(handle);
create index if not exists idx_workspaces_owner on public.workspaces(owner_user_id);
create index if not exists idx_workspace_members_user on public.workspace_members(user_id);
create index if not exists idx_campaigns_workspace on public.campaigns(workspace_id);
create index if not exists idx_posts_workspace on public.posts(workspace_id);
create index if not exists idx_posts_campaign on public.posts(campaign_id);
create index if not exists idx_post_versions_workspace on public.post_versions(workspace_id);
create index if not exists idx_post_versions_post on public.post_versions(post_id);
create index if not exists idx_post_versions_scheduled on public.post_versions(scheduled_for);
create index if not exists idx_persona_memories_workspace_category on public.persona_memories(workspace_id, category);
create index if not exists idx_persona_suggestions_workspace_status on public.persona_suggestions(workspace_id, status);
create index if not exists idx_media_assets_workspace on public.media_assets(workspace_id);
create index if not exists idx_connections_workspace on public.connections(workspace_id);
create index if not exists idx_notifications_workspace_read_created on public.notifications(workspace_id, read_at, created_at desc);
create index if not exists idx_brand_resources_workspace on public.brand_resources(workspace_id);
create index if not exists idx_brand_examples_workspace on public.brand_writing_examples(workspace_id);

-- Workspace membership helper used by every RLS policy.
create or replace function public.is_workspace_member(target_workspace_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.workspace_members
    where workspace_id = target_workspace_id
      and user_id = auth.uid()
  );
$$;

-- Row-level security
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles', 'workspaces', 'workspace_members', 'campaigns', 'posts',
    'post_versions', 'persona_settings', 'persona_memories',
    'persona_suggestions', 'learning_consent', 'brand_profiles',
    'brand_resources', 'brand_writing_examples', 'media_assets',
    'post_media_links', 'connections', 'notifications',
    'notification_preferences'
  ]
  loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('drop policy if exists %I_select_own on public.%I', table_name, table_name);
    execute format('drop policy if exists %I_insert_own on public.%I', table_name, table_name);
    execute format('drop policy if exists %I_update_own on public.%I', table_name, table_name);
    execute format('drop policy if exists %I_delete_own on public.%I', table_name, table_name);
  end loop;
end $$;

-- Profiles are private to their owner.
create policy profiles_select_own on public.profiles
  for select using (id = auth.uid());
create policy profiles_insert_own on public.profiles
  for insert with check (id = auth.uid());
create policy profiles_update_own on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_delete_own on public.profiles
  for delete using (id = auth.uid());

-- Direct owner policies for workspaces and memberships.
create policy workspaces_select_own on public.workspaces
  for select using (owner_user_id = auth.uid() or public.is_workspace_member(id));
create policy workspaces_insert_own on public.workspaces
  for insert with check (owner_user_id = auth.uid());
create policy workspaces_update_own on public.workspaces
  for update using (owner_user_id = auth.uid() or public.is_workspace_member(id))
  with check (owner_user_id = auth.uid() or public.is_workspace_member(id));
create policy workspaces_delete_own on public.workspaces
  for delete using (owner_user_id = auth.uid());

create policy workspace_members_select_own on public.workspace_members
  for select using (user_id = auth.uid() or public.is_workspace_member(workspace_id));
create policy workspace_members_insert_own on public.workspace_members
  for insert with check (user_id = auth.uid() or public.is_workspace_member(workspace_id));
create policy workspace_members_update_own on public.workspace_members
  for update using (user_id = auth.uid() or public.is_workspace_member(workspace_id))
  with check (user_id = auth.uid() or public.is_workspace_member(workspace_id));
create policy workspace_members_delete_own on public.workspace_members
  for delete using (user_id = auth.uid() or public.is_workspace_member(workspace_id));

-- Workspace-scoped tables.
create policy campaigns_select_own on public.campaigns
  for select using (public.is_workspace_member(workspace_id));
create policy campaigns_insert_own on public.campaigns
  for insert with check (public.is_workspace_member(workspace_id));
create policy campaigns_update_own on public.campaigns
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy campaigns_delete_own on public.campaigns
  for delete using (public.is_workspace_member(workspace_id));

create policy posts_select_own on public.posts
  for select using (public.is_workspace_member(workspace_id));
create policy posts_insert_own on public.posts
  for insert with check (public.is_workspace_member(workspace_id));
create policy posts_update_own on public.posts
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy posts_delete_own on public.posts
  for delete using (public.is_workspace_member(workspace_id));

create policy post_versions_select_own on public.post_versions
  for select using (public.is_workspace_member(workspace_id));
create policy post_versions_insert_own on public.post_versions
  for insert with check (public.is_workspace_member(workspace_id));
create policy post_versions_update_own on public.post_versions
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy post_versions_delete_own on public.post_versions
  for delete using (public.is_workspace_member(workspace_id));

create policy persona_settings_select_own on public.persona_settings
  for select using (public.is_workspace_member(workspace_id));
create policy persona_settings_insert_own on public.persona_settings
  for insert with check (public.is_workspace_member(workspace_id));
create policy persona_settings_update_own on public.persona_settings
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy persona_settings_delete_own on public.persona_settings
  for delete using (public.is_workspace_member(workspace_id));

create policy persona_memories_select_own on public.persona_memories
  for select using (public.is_workspace_member(workspace_id));
create policy persona_memories_insert_own on public.persona_memories
  for insert with check (public.is_workspace_member(workspace_id));
create policy persona_memories_update_own on public.persona_memories
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy persona_memories_delete_own on public.persona_memories
  for delete using (public.is_workspace_member(workspace_id));

create policy persona_suggestions_select_own on public.persona_suggestions
  for select using (public.is_workspace_member(workspace_id));
create policy persona_suggestions_insert_own on public.persona_suggestions
  for insert with check (public.is_workspace_member(workspace_id));
create policy persona_suggestions_update_own on public.persona_suggestions
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy persona_suggestions_delete_own on public.persona_suggestions
  for delete using (public.is_workspace_member(workspace_id));

create policy learning_consent_select_own on public.learning_consent
  for select using (public.is_workspace_member(workspace_id));
create policy learning_consent_insert_own on public.learning_consent
  for insert with check (public.is_workspace_member(workspace_id));
create policy learning_consent_update_own on public.learning_consent
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy learning_consent_delete_own on public.learning_consent
  for delete using (public.is_workspace_member(workspace_id));

create policy brand_profiles_select_own on public.brand_profiles
  for select using (public.is_workspace_member(workspace_id));
create policy brand_profiles_insert_own on public.brand_profiles
  for insert with check (public.is_workspace_member(workspace_id));
create policy brand_profiles_update_own on public.brand_profiles
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy brand_profiles_delete_own on public.brand_profiles
  for delete using (public.is_workspace_member(workspace_id));

create policy brand_resources_select_own on public.brand_resources
  for select using (public.is_workspace_member(workspace_id));
create policy brand_resources_insert_own on public.brand_resources
  for insert with check (public.is_workspace_member(workspace_id));
create policy brand_resources_update_own on public.brand_resources
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy brand_resources_delete_own on public.brand_resources
  for delete using (public.is_workspace_member(workspace_id));

create policy brand_writing_examples_select_own on public.brand_writing_examples
  for select using (public.is_workspace_member(workspace_id));
create policy brand_writing_examples_insert_own on public.brand_writing_examples
  for insert with check (public.is_workspace_member(workspace_id));
create policy brand_writing_examples_update_own on public.brand_writing_examples
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy brand_writing_examples_delete_own on public.brand_writing_examples
  for delete using (public.is_workspace_member(workspace_id));

create policy media_assets_select_own on public.media_assets
  for select using (public.is_workspace_member(workspace_id));
create policy media_assets_insert_own on public.media_assets
  for insert with check (public.is_workspace_member(workspace_id));
create policy media_assets_update_own on public.media_assets
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy media_assets_delete_own on public.media_assets
  for delete using (public.is_workspace_member(workspace_id));

create policy post_media_links_select_own on public.post_media_links
  for select using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and public.is_workspace_member(p.workspace_id)
    )
  );
create policy post_media_links_insert_own on public.post_media_links
  for insert with check (
    exists (
      select 1 from public.posts p
      where p.id = post_id and public.is_workspace_member(p.workspace_id)
    )
  );
create policy post_media_links_update_own on public.post_media_links
  for update using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and public.is_workspace_member(p.workspace_id)
    )
  ) with check (
    exists (
      select 1 from public.posts p
      where p.id = post_id and public.is_workspace_member(p.workspace_id)
    )
  );
create policy post_media_links_delete_own on public.post_media_links
  for delete using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and public.is_workspace_member(p.workspace_id)
    )
  );

create policy connections_select_own on public.connections
  for select using (public.is_workspace_member(workspace_id));
create policy connections_insert_own on public.connections
  for insert with check (public.is_workspace_member(workspace_id));
create policy connections_update_own on public.connections
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy connections_delete_own on public.connections
  for delete using (public.is_workspace_member(workspace_id));

create policy notifications_select_own on public.notifications
  for select using (public.is_workspace_member(workspace_id));
create policy notifications_insert_own on public.notifications
  for insert with check (public.is_workspace_member(workspace_id));
create policy notifications_update_own on public.notifications
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy notifications_delete_own on public.notifications
  for delete using (public.is_workspace_member(workspace_id));

create policy notification_preferences_select_own on public.notification_preferences
  for select using (public.is_workspace_member(workspace_id));
create policy notification_preferences_insert_own on public.notification_preferences
  for insert with check (public.is_workspace_member(workspace_id));
create policy notification_preferences_update_own on public.notification_preferences
  for update using (public.is_workspace_member(workspace_id))
  with check (public.is_workspace_member(workspace_id));
create policy notification_preferences_delete_own on public.notification_preferences
  for delete using (public.is_workspace_member(workspace_id));

-- Private media bucket. Object keys are scoped as {workspace_id}/{asset_id}/file.
insert into storage.buckets (id, name, public)
values ('media-assets', 'media-assets', false)
on conflict (id) do nothing;

drop policy if exists "media_assets_select_own" on storage.objects;
drop policy if exists "media_assets_insert_own" on storage.objects;
drop policy if exists "media_assets_update_own" on storage.objects;
drop policy if exists "media_assets_delete_own" on storage.objects;

create policy "media_assets_select_own" on storage.objects
  for select using (
    bucket_id = 'media-assets'
    and public.is_workspace_member(nullif(split_part(name, '/', 1), '')::uuid)
  );
create policy "media_assets_insert_own" on storage.objects
  for insert with check (
    bucket_id = 'media-assets'
    and public.is_workspace_member(nullif(split_part(name, '/', 1), '')::uuid)
  );
create policy "media_assets_update_own" on storage.objects
  for update using (
    bucket_id = 'media-assets'
    and public.is_workspace_member(nullif(split_part(name, '/', 1), '')::uuid)
  ) with check (
    bucket_id = 'media-assets'
    and public.is_workspace_member(nullif(split_part(name, '/', 1), '')::uuid)
  );
create policy "media_assets_delete_own" on storage.objects
  for delete using (
    bucket_id = 'media-assets'
    and public.is_workspace_member(nullif(split_part(name, '/', 1), '')::uuid)
  );
