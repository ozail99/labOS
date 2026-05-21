
-- Roles enum + table (separate from profiles to prevent privilege escalation)
create type public.app_role as enum ('technician', 'supervisor', 'head', 'doctor');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  arabic_name text,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create table public.labs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  lab_id uuid references public.labs(id) on delete set null,
  request_type text not null check (request_type in ('program','repair','maintenance','other')),
  title text not null,
  details text,
  priority text not null default 'med' check (priority in ('low','med','high')),
  needed_by date,
  status text not null default 'open' check (status in ('open','in_progress','done','rejected')),
  created_at timestamptz not null default now()
);

-- Security definer role check (avoids recursive RLS)
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  )
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role in ('technician','supervisor','head')
  )
$$;

-- Auto-create profile + default doctor role on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));

  insert into public.user_roles (user_id, role)
  values (new.id, 'doctor');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.labs enable row level security;
alter table public.requests enable row level security;

-- Policies: profiles
create policy "profiles readable by authenticated"
  on public.profiles for select to authenticated using (true);
create policy "users update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Policies: user_roles (read for self + staff; no client writes)
create policy "users read own roles"
  on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.is_staff(auth.uid()));

-- Policies: labs (everyone signed in can read)
create policy "labs readable"
  on public.labs for select to authenticated using (true);
create policy "staff manage labs"
  on public.labs for all to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- Policies: requests
create policy "doctors create own requests"
  on public.requests for insert to authenticated
  with check (created_by = auth.uid() and public.has_role(auth.uid(), 'doctor'));

create policy "owners read own requests"
  on public.requests for select to authenticated
  using (created_by = auth.uid() or public.is_staff(auth.uid()));

create policy "owners update own open requests"
  on public.requests for update to authenticated
  using (created_by = auth.uid()) with check (created_by = auth.uid());

create policy "staff update any request"
  on public.requests for update to authenticated
  using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- Realtime
alter table public.requests replica identity full;
alter publication supabase_realtime add table public.requests;

-- Seed labs
insert into public.labs (code, name) values
  ('CPE-201', 'مختبر الدوائر الرقمية'),
  ('CPE-305', 'مختبر المعالجات الدقيقة'),
  ('CPE-410', 'مختبر الشبكات'),
  ('CPE-450', 'مختبر الذكاء الاصطناعي');
