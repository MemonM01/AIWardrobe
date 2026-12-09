create table if not exists users (
    id uuid primary key references auth.users(id) on delete cascade, -- same id as the supabase login user
    email text not null,
    age integer check (age >= 13 and age <= 120),
    gender text check (gender in ('male', 'female', 'other')),
    style_prefs text[] not null default '{}',
    created_at timestamptz not null default now()
);

create table if not exists garments (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references users(id) on delete cascade, -- delete a user = delete there clothes
    category text not null check (category in
        ('shirt', 'tshirt', 'pants', 'shorts', 'jacket', 'shoes', 'accessory')), -- has to match Category in models.py
    primary_color text not null,
    formality integer not null check (formality between 1 and 5),
    pattern text not null default 'solid',
    season text[] not null default '{}',
    image_url text not null,
    created_at timestamptz not null default now()
);

-- every query filters by user_id so this makes it faster
create index if not exists garments_user_id_idx on garments (user_id);

-- users can only see there own stuff
-- my backend uses the service key so it skips this anyway, its more of a backup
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

-- makes a users row when someone signs up, the backend never sees signups so it has to be done here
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
