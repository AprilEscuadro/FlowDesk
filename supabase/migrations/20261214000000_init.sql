-- =========================================================
-- FlowDesk initial schema: profiles, workspaces, projects, tasks
-- =========================================================

-- Helper: keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- Tables ----------
create table public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    display_name text not null default '',
    avatar_url text,
    timezone text not null default 'Asia/Manila',
    week_starts_on smallint not null default 1 check (week_starts_on in (0, 1)),
    created_at timestamptz not null default now (),
    updated_at timestamptz not null default now ()
);

create table public.workspaces (
    id uuid primary key default gen_random_uuid (),
    name text not null,
    owner_id uuid not null references auth.users (id) on delete cascade,
    is_personal boolean not null default false,
    created_at timestamptz not null default now (),
    updated_at timestamptz not null default now ()
);

create table public.workspace_members (
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    user_id uuid not null references auth.users (id) on delete cascade,
    role text not null default 'member' check (
        role in (
            'owner',
            'admin',
            'member',
            'viewer'
        )
    ),
    created_at timestamptz not null default now (),
    primary key (workspace_id, user_id)
);

create table public.projects (
    id uuid primary key default gen_random_uuid (),
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    name text not null,
    description text,
    color text not null default '#8B7CF6',
    status text not null default 'active' check (
        status in (
            'planning',
            'active',
            'on_hold',
            'completed',
            'archived'
        )
    ),
    created_by uuid not null references auth.users (id),
    created_at timestamptz not null default now (),
    updated_at timestamptz not null default now ()
);

create table public.tasks (
    id uuid primary key default gen_random_uuid (),
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    project_id uuid references public.projects (id) on delete set null,
    parent_task_id uuid references public.tasks (id) on delete cascade,
    title text not null check (char_length (title) > 0),
    description text,
    status text not null default 'todo' check (
        status in (
            'todo',
            'in_progress',
            'waiting',
            'completed',
            'archived'
        )
    ),
    priority text not null default 'medium' check (
        priority in (
            'low',
            'medium',
            'high',
            'urgent'
        )
    ),
    due_date date,
    assignee_id uuid references auth.users (id) on delete set null,
    created_by uuid not null references auth.users (id),
    completed_at timestamptz,
    created_at timestamptz not null default now (),
    updated_at timestamptz not null default now ()
);

create index tasks_workspace_idx on public.tasks (workspace_id);

create index tasks_project_idx on public.tasks (project_id);

create index tasks_assignee_idx on public.tasks (assignee_id);

create index tasks_due_date_idx on public.tasks (due_date);

create index projects_workspace_idx on public.projects (workspace_id);

-- updated_at triggers
create trigger set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.workspaces
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

create trigger set_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();

-- ---------- Membership helper (avoids RLS recursion) ----------
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id and user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_workspace_member (uuid)
from public, anon;

grant execute on function public.is_workspace_member (uuid) to authenticated;

-- ---------- New user: profile + personal workspace ----------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_ws uuid;
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );

  insert into public.workspaces (name, owner_id, is_personal)
  values ('Personal', new.id, true)
  returning id into new_ws;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (new_ws, new.id, 'owner');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;

alter table public.workspaces enable row level security;

alter table public.workspace_members enable row level security;

alter table public.projects enable row level security;

alter table public.tasks enable row level security;

-- profiles: only your own
create policy "profiles_select_own" on public.profiles for
select to authenticated using (
        id = (
            select auth.uid ()
        )
    );

create policy "profiles_update_own" on public.profiles for
update to authenticated using (
    id = (
        select auth.uid ()
    )
)
with
    check (
        id = (
            select auth.uid ()
        )
    );

-- workspaces: members can see, owner can edit
create policy "workspaces_select_member" on public.workspaces for
select to authenticated using (
        public.is_workspace_member (id)
    );

create policy "workspaces_update_owner" on public.workspaces for
update to authenticated using (
    owner_id = (
        select auth.uid ()
    )
)
with
    check (
        owner_id = (
            select auth.uid ()
        )
    );

-- workspace_members: see members of your workspaces
create policy "members_select_same_workspace" on public.workspace_members for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

-- projects: members of the workspace
create policy "projects_select" on public.projects for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

create policy "projects_insert" on public.projects for insert to authenticated
with
    check (
        public.is_workspace_member (workspace_id)
        and created_by = (
            select auth.uid ()
        )
    );

create policy "projects_update" on public.projects for
update to authenticated using (
    public.is_workspace_member (workspace_id)
)
with
    check (
        public.is_workspace_member (workspace_id)
    );

create policy "projects_delete" on public.projects for delete to authenticated using (
    public.is_workspace_member (workspace_id)
);

-- tasks: members of the workspace
create policy "tasks_select" on public.tasks for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

create policy "tasks_insert" on public.tasks for insert to authenticated
with
    check (
        public.is_workspace_member (workspace_id)
        and created_by = (
            select auth.uid ()
        )
    );

create policy "tasks_update" on public.tasks for
update to authenticated using (
    public.is_workspace_member (workspace_id)
)
with
    check (
        public.is_workspace_member (workspace_id)
    );

create policy "tasks_delete" on public.tasks for delete to authenticated using (
    public.is_workspace_member (workspace_id)
);

-- ---------- Permissions (auto-grant is off, so be explicit) ----------
grant usage on schema public to authenticated;

grant select, update on public.profiles to authenticated;

grant select, update on public.workspaces to authenticated;

grant select on public.workspace_members to authenticated;

grant
select, insert,
update, delete on public.projects to authenticated;

grant
select, insert,
update, delete on public.tasks to authenticated;