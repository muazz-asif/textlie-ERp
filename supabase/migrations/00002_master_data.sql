-- Phase 2: Core master data

create table public.units (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  created_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.unit_conversions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  from_unit_id uuid not null references public.units (id) on delete cascade,
  to_unit_id uuid not null references public.units (id) on delete cascade,
  factor numeric(18, 8) not null check (factor > 0),
  created_at timestamptz not null default now(),
  unique (company_id, from_unit_id, to_unit_id)
);

create table public.warehouses (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  address text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.warehouse_locations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  warehouse_id uuid not null references public.warehouses (id) on delete cascade,
  code text not null,
  name text not null,
  created_at timestamptz not null default now(),
  unique (warehouse_id, code)
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  phone text,
  email text,
  address text,
  credit_limit numeric(18, 2) default 0,
  payment_terms_days int default 30,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  phone text,
  email text,
  address text,
  payment_terms_days int default 30,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.item_categories (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  parent_id uuid references public.item_categories (id),
  created_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  sku text not null,
  name text not null,
  category_id uuid references public.item_categories (id),
  unit_id uuid not null references public.units (id),
  item_type text not null default 'raw_material'
    check (item_type in (
      'raw_material', 'yarn', 'fabric', 'dye', 'chemical',
      'accessory', 'packing', 'wip', 'finished_good', 'other'
    )),
  reorder_level numeric(18, 4) default 0,
  standard_cost numeric(18, 4) default 0,
  sales_price numeric(18, 4) default 0,
  track_batch boolean not null default false,
  track_lot boolean not null default false,
  track_roll boolean not null default false,
  track_shade boolean not null default false,
  track_size boolean not null default false,
  track_grade boolean not null default false,
  is_active boolean not null default true,
  attributes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, sku)
);

create table public.account_groups (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  account_type text not null check (account_type in (
    'asset', 'liability', 'equity', 'income', 'expense'
  )),
  parent_id uuid references public.account_groups (id),
  created_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  group_id uuid not null references public.account_groups (id),
  account_type text not null check (account_type in (
    'asset', 'liability', 'equity', 'income', 'expense'
  )),
  is_cash_bank boolean not null default false,
  is_control boolean not null default false,
  is_active boolean not null default true,
  opening_balance numeric(18, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.document_sequences (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  doc_type text not null,
  prefix text not null default '',
  next_number bigint not null default 1,
  padding int not null default 4,
  unique (company_id, doc_type)
);

create trigger warehouses_updated_at before update on public.warehouses
  for each row execute function public.set_updated_at();
create trigger customers_updated_at before update on public.customers
  for each row execute function public.set_updated_at();
create trigger suppliers_updated_at before update on public.suppliers
  for each row execute function public.set_updated_at();
create trigger items_updated_at before update on public.items
  for each row execute function public.set_updated_at();
create trigger accounts_updated_at before update on public.accounts
  for each row execute function public.set_updated_at();

create index items_company_id_idx on public.items (company_id);
create index customers_company_id_idx on public.customers (company_id);
create index suppliers_company_id_idx on public.suppliers (company_id);
create index accounts_company_id_idx on public.accounts (company_id);
create index warehouses_company_id_idx on public.warehouses (company_id);

-- RLS
alter table public.units enable row level security;
alter table public.unit_conversions enable row level security;
alter table public.warehouses enable row level security;
alter table public.warehouse_locations enable row level security;
alter table public.customers enable row level security;
alter table public.suppliers enable row level security;
alter table public.item_categories enable row level security;
alter table public.items enable row level security;
alter table public.account_groups enable row level security;
alter table public.accounts enable row level security;
alter table public.document_sequences enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'units', 'unit_conversions', 'warehouses', 'warehouse_locations',
    'customers', 'suppliers', 'item_categories', 'items',
    'account_groups', 'accounts', 'document_sequences'
  ]
  loop
    execute format(
      'create policy %I on public.%I for select using (public.is_company_member(company_id));',
      t || '_select', t
    );
    execute format(
      'create policy %I on public.%I for insert with check (public.is_company_member(company_id));',
      t || '_insert', t
    );
    execute format(
      'create policy %I on public.%I for update using (public.is_company_member(company_id));',
      t || '_update', t
    );
    execute format(
      'create policy %I on public.%I for delete using (public.is_company_member(company_id));',
      t || '_delete', t
    );
  end loop;
end $$;
