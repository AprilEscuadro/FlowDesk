-- Adds what the app code already uses but the first migration does not create,
-- and stops the "viewer" role from writing.

-- ---------- Who may write ----------
create or replace function public.can_edit_workspace(ws_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id
      and user_id = (select auth.uid())
      and role in ('owner', 'admin', 'member')
  );
$$;

revoke execute on function public.can_edit_workspace (uuid)
from public, anon;

grant execute on function public.can_edit_workspace (uuid) to authenticated;

-- ---------- My Day ----------
alter table public.tasks add column if not exists my_day_date date;

create index if not exists tasks_my_day_idx on public.tasks (my_day_date);

-- ---------- Lists and notes ----------
create table if not exists public.lists (
    id uuid primary key default gen_random_uuid (),
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    name text not null check (char_length (name) > 0),
    created_by uuid not null references auth.users (id),
    created_at timestamptz not null default now (),
    updated_at timestamptz not null default now ()
);

create table if not exists public.list_items (
    id uuid primary key default gen_random_uuid (),
    list_id uuid not null references public.lists (id) on delete cascade,
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    text text not null check (char_length (text) > 0),
    checked boolean not null default false,
    created_at timestamptz not null default now (),
    updated_at timestamptz not null default now ()
);

create table if not exists public.notes (
    id uuid primary key default gen_random_uuid (),
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    title text not null default '',
    content text not null default '',
    created_by uuid not null references auth.users (id),
    created_at timestamptz not null default now (),
    updated_at timestamptz not null default now ()
);

create index if not exists lists_workspace_idx on public.lists (workspace_id);

create index if not exists list_items_list_idx on public.list_items (list_id);

create index if not exists notes_workspace_idx on public.notes (workspace_id);

drop trigger if exists set_updated_at on public.lists;

create trigger set_updated_at before update on public.lists
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.list_items;

create trigger set_updated_at before update on public.list_items
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.notes;

create trigger set_updated_at before update on public.notes
  for each row execute function public.set_updated_at();

alter table public.lists enable row level security;

alter table public.list_items enable row level security;

alter table public.notes enable row level security;

grant
select, insert,
update, delete on public.lists to authenticated;

grant
select, insert,
update, delete on public.list_items to authenticated;

grant
select, insert,
update, delete on public.notes to authenticated;

-- ---------- Policies: lists ----------
drop policy if exists "lists_select" on public.lists;

create policy "lists_select" on public.lists for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

drop policy if exists "lists_insert" on public.lists;

create policy "lists_insert" on public.lists for insert to authenticated
with
    check (
        public.can_edit_workspace (workspace_id)
        and created_by = (
            select auth.uid ()
        )
    );

drop policy if exists "lists_update" on public.lists;

create policy "lists_update" on public.lists for
update to authenticated using (
    public.can_edit_workspace (workspace_id)
)
with
    check (
        public.can_edit_workspace (workspace_id)
    );

drop policy if exists "lists_delete" on public.lists;

create policy "lists_delete" on public.lists for delete to authenticated using (
    public.can_edit_workspace (workspace_id)
);

-- ---------- Policies: list_items (item must stay in its list's workspace) ----------
drop policy if exists "list_items_select" on public.list_items;

create policy "list_items_select" on public.list_items for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

drop policy if exists "list_items_insert" on public.list_items;

create policy "list_items_insert" on public.list_items for insert to authenticated
with
    check (
        public.can_edit_workspace (workspace_id)
        and exists (
            select 1
            from public.lists l
            where
                l.id = list_items.list_id
                and l.workspace_id = list_items.workspace_id
        )
    );

drop policy if exists "list_items_update" on public.list_items;

create policy "list_items_update" on public.list_items for
update to authenticated using (
    public.can_edit_workspace (workspace_id)
)
with
    check (
        public.can_edit_workspace (workspace_id)
        and exists (
            select 1
            from public.lists l
            where
                l.id = list_items.list_id
                and l.workspace_id = list_items.workspace_id
        )
    );

drop policy if exists "list_items_delete" on public.list_items;

create policy "list_items_delete" on public.list_items for delete to authenticated using (
    public.can_edit_workspace (workspace_id)
);

-- ---------- Policies: notes ----------
drop policy if exists "notes_select" on public.notes;

create policy "notes_select" on public.notes for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

drop policy if exists "notes_insert" on public.notes;

create policy "notes_insert" on public.notes for insert to authenticated
with
    check (
        public.can_edit_workspace (workspace_id)
        and created_by = (
            select auth.uid ()
        )
    );

drop policy if exists "notes_update" on public.notes;

create policy "notes_update" on public.notes for
update to authenticated using (
    public.can_edit_workspace (workspace_id)
)
with
    check (
        public.can_edit_workspace (workspace_id)
    );

drop policy if exists "notes_delete" on public.notes;

create policy "notes_delete" on public.notes for delete to authenticated using (
    public.can_edit_workspace (workspace_id)
);

-- ---------- Tighten projects and tasks ----------
drop policy if exists "projects_insert" on public.projects;

create policy "projects_insert" on public.projects for insert to authenticated
with
    check (
        public.can_edit_workspace (workspace_id)
        and created_by = (
            select auth.uid ()
        )
    );

drop policy if exists "projects_update" on public.projects;

create policy "projects_update" on public.projects for
update to authenticated using (
    public.can_edit_workspace (workspace_id)
)
with
    check (
        public.can_edit_workspace (workspace_id)
    );

drop policy if exists "projects_delete" on public.projects;

create policy "projects_delete" on public.projects for delete to authenticated using (
    public.can_edit_workspace (workspace_id)
);

-- A task may only point to a project in the same workspace.
drop policy if exists "tasks_insert" on public.tasks;

create policy "tasks_insert" on public.tasks for insert to authenticated
with
    check (
        public.can_edit_workspace (workspace_id)
        and created_by = (
            select auth.uid ()
        )
        and (
            project_id is null
            or exists (
                select 1
                from public.projects p
                where
                    p.id = tasks.project_id
                    and p.workspace_id = tasks.workspace_id
            )
        )
    );

drop policy if exists "tasks_update" on public.tasks;

create policy "tasks_update" on public.tasks for
update to authenticated using (
    public.can_edit_workspace (workspace_id)
)
with
    check (
        public.can_edit_workspace (workspace_id)
        and (
            project_id is null
            or exists (
                select 1
                from public.projects p
                where
                    p.id = tasks.project_id
                    and p.workspace_id = tasks.workspace_id
            )
        )
    );

drop policy if exists "tasks_delete" on public.tasks;

create policy "tasks_delete" on public.tasks for delete to authenticated using (
    public.can_edit_workspace (workspace_id)
);