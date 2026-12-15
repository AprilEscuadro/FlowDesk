-- Profile and preference fields used by Settings.
-- Run after 20261216000000_task_checklists_labels.sql

alter table public.profiles
add column if not exists username text check (
    username ~ '^[a-z0-9_]{3,20}$'
),
add column if not exists bio text check (char_length (bio) <= 300),
add column if not exists locale text not null default 'en' check (
    locale in ('en', 'fil', 'ceb')
),
add column if not exists date_format text not null default 'mdy' check (
    date_format in ('mdy', 'dmy', 'iso')
),
add column if not exists default_landing text not null default '/home' check (
    default_landing in (
        '/home',
        '/tasks',
        '/my-day',
        '/projects',
        '/lists',
        '/calendar',
        '/notes'
    )
);

-- One username per person, ignoring upper/lower case. Empty usernames are allowed.
create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username))
where
    username is not null;