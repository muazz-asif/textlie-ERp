-- Phase 1: Foundation — companies, membership, roles, permissions, audit
-- Multi-tenant ready: every row scoped by company_id where applicable

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Companies
-- ---------------------------------------------------------------------------
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  legal_name text not null,
  display_name text,
  address text,
  phone text,
  email text,
  tax_identifier text,
  currency_code text not null default 'PKR',
  timezone text not null default 'Asia/Karachi',
  fiscal_year_start_month int not null default 7 check (fiscal_year_start_month between 1 and 12),
  date_format text not null default 'DD MMM YYYY',
  allow_negative_stock boolean not null default false,
  enabled_modules jsonb not null default '{"spinning":false,"weaving":false,"knitting":false,"dyeing":false,"printing":false,"finishing":false,"stitching":false}'::jsonb,
  costing_method text not null default 'weighted_average',
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Roles & permissions
-- ---------------------------------------------------------------------------
create table public.roles (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  module text not null,
  created_at timestamptz not null default now()
);

create table public.role_permissions (
  role_id uuid not null references public.roles (id) on delete cascade,
  permission_id uuid not null references public.permissions (id) on delete cascade,
  primary key (role_id, permission_id)
);

create table public.company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role_id uuid not null references public.roles (id),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, user_id)
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid references public.companies (id) on delete set null,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);

create index company_members_user_id_idx on public.company_members (user_id);
create index company_members_company_id_idx on public.company_members (company_id);
create index roles_company_id_idx on public.roles (company_id);
create index audit_events_company_id_idx on public.audit_events (company_id);
create index audit_events_created_at_idx on public.audit_events (created_at desc);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger companies_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger company_members_updated_at
  before update on public.company_members
  for each row execute function public.set_updated_at();

create or replace function public.is_company_member(p_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.company_members m
    where m.company_id = p_company_id
      and m.user_id = auth.uid()
      and m.is_active = true
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.email
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Seed global permission catalogue
insert into public.permissions (code, name, module) values
  ('settings.view', 'View settings', 'settings'),
  ('settings.manage', 'Manage settings', 'settings'),
  ('users.view', 'View users', 'settings'),
  ('users.manage', 'Manage users', 'settings'),
  ('finance.view', 'View finance', 'finance'),
  ('finance.create', 'Create finance docs', 'finance'),
  ('finance.edit', 'Edit finance docs', 'finance'),
  ('finance.approve', 'Approve finance docs', 'finance'),
  ('finance.post', 'Post finance docs', 'finance'),
  ('finance.reverse', 'Reverse finance docs', 'finance'),
  ('finance.export', 'Export finance reports', 'finance'),
  ('inventory.view', 'View inventory', 'inventory'),
  ('inventory.create', 'Create inventory docs', 'inventory'),
  ('inventory.edit', 'Edit inventory docs', 'inventory'),
  ('inventory.adjust', 'Adjust stock', 'inventory'),
  ('procurement.view', 'View procurement', 'procurement'),
  ('procurement.create', 'Create purchase docs', 'procurement'),
  ('procurement.edit', 'Edit purchase docs', 'procurement'),
  ('procurement.approve', 'Approve purchases', 'procurement'),
  ('sales.view', 'View sales', 'sales'),
  ('sales.create', 'Create sales docs', 'sales'),
  ('sales.edit', 'Edit sales docs', 'sales'),
  ('sales.approve', 'Approve sales', 'sales'),
  ('production.view', 'View production', 'production'),
  ('production.create', 'Create production docs', 'production'),
  ('production.edit', 'Edit production docs', 'production'),
  ('quality.view', 'View quality', 'quality'),
  ('quality.create', 'Create quality docs', 'quality'),
  ('reports.view', 'View reports', 'reporting'),
  ('reports.export', 'Export reports', 'reporting'),
  ('audit.view', 'View audit trail', 'settings');

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.companies enable row level security;
alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.company_members enable row level security;
alter table public.audit_events enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (id = auth.uid());

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid());

create policy "permissions_select_authenticated"
  on public.permissions for select
  to authenticated
  using (true);

create policy "companies_select_member"
  on public.companies for select
  using (public.is_company_member(id));

create policy "companies_update_member"
  on public.companies for update
  using (public.is_company_member(id));

create policy "companies_insert_authenticated"
  on public.companies for insert
  to authenticated
  with check (true);

create policy "roles_select_member"
  on public.roles for select
  using (public.is_company_member(company_id));

create policy "role_permissions_select_member"
  on public.role_permissions for select
  using (
    exists (
      select 1 from public.roles r
      where r.id = role_id and public.is_company_member(r.company_id)
    )
  );

create policy "members_select_same_company"
  on public.company_members for select
  using (public.is_company_member(company_id) or user_id = auth.uid());

create policy "members_insert_self_or_member"
  on public.company_members for insert
  to authenticated
  with check (user_id = auth.uid() or public.is_company_member(company_id));

create policy "audit_select_member"
  on public.audit_events for select
  using (company_id is null or public.is_company_member(company_id));

create policy "audit_insert_member"
  on public.audit_events for insert
  to authenticated
  with check (company_id is null or public.is_company_member(company_id));
