-- aiwardrobe schema — matches app/models.py and the queries in app/routers/*.py.
-- Run this against your Supabase project's SQL editor (or `supabase db push`).

create table if not exists users (
    id uuid primary key references auth.users(id) on delete cascade,
    email text not null,
    age integer check (age >= 13 and age <= 120),
    gender text check (gender in ('male', 'female', 'other')),
    style_prefs text[] not null default '{}',
    body_photo_url text,
    created_at timestamptz not null default now()
);

create table if not exists garments (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id) on delete cascade,
    category text not null check (category in
        ('shirt', 'tshirt', 'pants', 'shorts', 'jacket', 'shoes', 'accessory')),
    primary_color text not null,
    formality integer not null check (formality between 1 and 5),
    pattern text not null default 'solid',
    season text[] not null default '{}',
    image_url text not null,
    created_at timestamptz not null default now()
);

create index if not exists garments_user_id_idx on garments (user_id);

-- RLS is defense-in-depth: the FastAPI backend uses the service-role key and
-- bypasses these policies, filtering by user_id in application code instead.
-- These policies matter if the anon/publishable key is ever used directly
-- (e.g. client-side Supabase calls) — without them that key could read/write
-- any row.
alter table users enable row level security;
alter table garments enable row level security;

create policy "Users can view own profile" on users
    for select using (auth.uid() = id);
create policy "Users can update own profile" on users
    for update using (auth.uid() = id);

create policy "Users can view own garments" on garments
    for select using (auth.uid() = user_id);
create policy "Users can insert own garments" on garments
    for insert with check (auth.uid() = user_id);
create policy "Users can delete own garments" on garments
    for delete using (auth.uid() = user_id);

-- Auto-provision a users row when someone signs up via Supabase Auth, so
-- GET /profile/ never hits a missing row for a legitimately authenticated user.
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.users (id, email) values (new.id, new.email);
    return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();
