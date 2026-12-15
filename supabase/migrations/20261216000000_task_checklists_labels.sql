-- Task checklist items and labels.
-- Run after 20261215000000_lists_notes_myday.sql

-- ---------- Tables ----------
create table if not exists public.task_checklist_items (
    id uuid primary key default gen_random_uuid (),
    task_id uuid not null references public.tasks (id) on delete cascade,
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    title text not null check (
        char_length (title) between 1 and 200
    ),
    is_completed boolean not null default false,
    position integer not null default 0,
    created_at timestamptz not null default now (),
    updated_at timestamptz not null default now ()
);

create table if not exists public.task_labels (
    id uuid primary key default gen_random_uuid (),
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    name text not null check (
        char_length (name) between 1 and 40
    ),
    color text not null default '#8B7CF6' check (color ~ '^#[0-9a-fA-F]{6}$'),
    created_at timestamptz not null default now ()
);

create table if not exists public.task_label_links (
    task_id uuid not null references public.tasks (id) on delete cascade,
    label_id uuid not null references public.task_labels (id) on delete cascade,
    workspace_id uuid not null references public.workspaces (id) on delete cascade,
    primary key (task_id, label_id)
);

create index if not exists task_checklist_items_task_idx on public.task_checklist_items (task_id);

create unique index if not exists task_labels_workspace_name_idx on public.task_labels (workspace_id, lower(name));

create index if not exists task_label_links_label_idx on public.task_label_links (label_id);

drop trigger if exists set_updated_at on public.task_checklist_items;

create trigger set_updated_at before update on public.task_checklist_items
  for each row execute function public.set_updated_at();

-- ---------- RLS on ----------
alter table public.task_checklist_items enable row level security;

alter table public.task_labels enable row level security;

alter table public.task_label_links enable row level security;

grant
select, insert,
update, delete on public.task_checklist_items to authenticated;

grant
select, insert,
update, delete on public.task_labels to authenticated;

grant
select, insert, delete on public.task_label_links to authenticated;

-- ---------- Policies: checklist items (must belong to a task in the same workspace) ----------
drop policy if exists "checklist_select" on public.task_checklist_items;

create policy "checklist_select" on public.task_checklist_items for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

drop policy if exists "checklist_insert" on public.task_checklist_items;

create policy "checklist_insert" on public.task_checklist_items for insert to authenticated
with
    check (
        public.can_edit_workspace (workspace_id)
        and exists (
            select 1
            from public.tasks t
            where
                t.id = task_checklist_items.task_id
                and t.workspace_id = task_checklist_items.workspace_id
        )
    );

drop policy if exists "checklist_update" on public.task_checklist_items;

create policy "checklist_update" on public.task_checklist_items for
update to authenticated using (
    public.can_edit_workspace (workspace_id)
)
with
    check (
        public.can_edit_workspace (workspace_id)
        and exists (
            select 1
            from public.tasks t
            where
                t.id = task_checklist_items.task_id
                and t.workspace_id = task_checklist_items.workspace_id
        )
    );

drop policy if exists "checklist_delete" on public.task_checklist_items;

create policy "checklist_delete" on public.task_checklist_items for delete to authenticated using (
    public.can_edit_workspace (workspace_id)
);

-- ---------- Policies: labels ----------
drop policy if exists "labels_select" on public.task_labels;

create policy "labels_select" on public.task_labels for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

drop policy if exists "labels_insert" on public.task_labels;

create policy "labels_insert" on public.task_labels for insert to authenticated
with
    check (
        public.can_edit_workspace (workspace_id)
    );

drop policy if exists "labels_update" on public.task_labels;

create policy "labels_update" on public.task_labels for
update to authenticated using (
    public.can_edit_workspace (workspace_id)
)
with
    check (
        public.can_edit_workspace (workspace_id)
    );

drop policy if exists "labels_delete" on public.task_labels;

create policy "labels_delete" on public.task_labels for delete to authenticated using (
    public.can_edit_workspace (workspace_id)
);

-- ---------- Policies: label links (task and label must be in the same workspace) ----------
drop policy if exists "label_links_select" on public.task_label_links;

create policy "label_links_select" on public.task_label_links for
select to authenticated using (
        public.is_workspace_member (workspace_id)
    );

drop policy if exists "label_links_insert" on public.task_label_links;

create policy "label_links_insert" on public.task_label_links for insert to authenticated
with
    check (
        public.can_edit_workspace (workspace_id)
        and exists (
            select 1
            from public.tasks t
            where
                t.id = task_label_links.task_id
                and t.workspace_id = task_label_links.workspace_id
        )
        and exists (
            select 1
            from public.task_labels l
            where
                l.id = task_label_links.label_id
                and l.workspace_id = task_label_links.workspace_id
        )
    );

drop policy if exists "label_links_delete" on public.task_label_links;

create policy "label_links_delete" on public.task_label_links for delete to authenticated using (
    public.can_edit_workspace (workspace_id)
);