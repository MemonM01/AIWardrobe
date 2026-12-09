-- users table
create table if not exists users (
    id uuid primary key references auth.users(id) on delete cascade, -- same id as the supabase login user, if login user is deleted this row is too
    email text not null,
    age integer check (age >= 13 and age <= 120), -- database wont allow ages outside this
    gender text check (gender in ('male', 'female', 'other')),
    style_prefs text[] not null default '{}', -- text[] = list of text, starts empty
    body_photo_url text,
    created_at timestamptz not null default now() -- time it was made
);

-- clothes table
create table if not exists garments (
    id uuid primary key default gen_random_uuid(), -- random id if none
    user_id uuid not null references users(id) on delete cascade, -- who owns it, delete user = delete there clothes
    category text not null check (category in
        ('shirt', 'tshirt', 'pants', 'shorts', 'jacket', 'shoes', 'accessory')),
    primary_color text not null,
    formality integer not null check (formality between 1 and 5),
    pattern text not null default 'solid',
    season text[] not null default '{}',
    image_url text not null,
    created_at timestamptz not null default now()
);

-- makes looking up clothes by user faster
create index if not exists garments_user_id_idx on garments (user_id);

-- turn on security so users only see their own stuff
-- my backend uses the service key so it skips this anyway, its more of a backup
alter table users enable row level security;
alter table garments enable row level security;

-- users can see and edit their own profile
-- auth.uid() = the id of whoever is logged in
create policy "Users can view own profile" on users
    for select using (auth.uid() = id);
create policy "Users can update own profile" on users
    for update using (auth.uid() = id);

-- users can see, add and delete their own clothes
create policy "Users can view own garments" on garments
    for select using (auth.uid() = user_id);
create policy "Users can insert own garments" on garments
    for insert with check (auth.uid() = user_id);
create policy "Users can delete own garments" on garments
    for delete using (auth.uid() = user_id);

-- add a row to users when someone signs up
-- new = the new login user that was just made
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.users (id, email) values (new.id, new.email);
    return new;
end;
$$ language plpgsql security definer set search_path = public; -- security definer = runs with admin rights so it can write to users

-- runs the function above after every signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();
