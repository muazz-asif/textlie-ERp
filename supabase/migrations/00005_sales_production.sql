-- Phase 5: Sales, production, quality

create table public.sales_orders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  so_number text not null,
  customer_id uuid not null references public.customers (id),
  order_date date not null,
  delivery_date date,
  status text not null default 'draft'
    check (status in ('draft', 'confirmed', 'partial', 'dispatched', 'invoiced', 'cancelled')),
  memo text,
  total_amount numeric(18, 2) not null default 0,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, so_number)
);

create table public.sales_order_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  sales_order_id uuid not null references public.sales_orders (id) on delete cascade,
  item_id uuid not null references public.items (id),
  unit_id uuid not null references public.units (id),
  quantity numeric(18, 4) not null check (quantity > 0),
  dispatched_qty numeric(18, 4) not null default 0,
  unit_price numeric(18, 4) not null default 0,
  discount_pct numeric(8, 4) not null default 0,
  line_total numeric(18, 2) not null default 0,
  line_no int not null default 1
);

create table public.delivery_challans (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  challan_number text not null,
  sales_order_id uuid references public.sales_orders (id),
  customer_id uuid not null references public.customers (id),
  warehouse_id uuid not null references public.warehouses (id),
  challan_date date not null,
  status text not null default 'draft'
    check (status in ('draft', 'posted', 'cancelled')),
  memo text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, challan_number)
);

create table public.delivery_challan_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  delivery_challan_id uuid not null references public.delivery_challans (id) on delete cascade,
  sales_order_line_id uuid references public.sales_order_lines (id),
  item_id uuid not null references public.items (id),
  unit_id uuid not null references public.units (id),
  quantity numeric(18, 4) not null check (quantity > 0),
  line_no int not null default 1
);

create table public.sales_invoices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  invoice_number text not null,
  customer_id uuid not null references public.customers (id),
  sales_order_id uuid references public.sales_orders (id),
  delivery_challan_id uuid references public.delivery_challans (id),
  invoice_date date not null,
  due_date date,
  status text not null default 'draft'
    check (status in ('draft', 'posted', 'paid', 'cancelled')),
  subtotal numeric(18, 2) not null default 0,
  tax_amount numeric(18, 2) not null default 0,
  total_amount numeric(18, 2) not null default 0,
  journal_entry_id uuid references public.journal_entries (id),
  memo text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, invoice_number)
);

create table public.bills_of_materials (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  code text not null,
  name text not null,
  finished_item_id uuid not null references public.items (id),
  output_qty numeric(18, 4) not null default 1 check (output_qty > 0),
  process_stage text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, code)
);

create table public.bom_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  bom_id uuid not null references public.bills_of_materials (id) on delete cascade,
  component_item_id uuid not null references public.items (id),
  unit_id uuid not null references public.units (id),
  quantity numeric(18, 4) not null check (quantity > 0),
  scrap_pct numeric(8, 4) not null default 0,
  line_no int not null default 1
);

create table public.production_orders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  order_number text not null,
  bom_id uuid references public.bills_of_materials (id),
  finished_item_id uuid not null references public.items (id),
  warehouse_id uuid not null references public.warehouses (id),
  process_stage text,
  planned_qty numeric(18, 4) not null check (planned_qty > 0),
  completed_qty numeric(18, 4) not null default 0,
  scrap_qty numeric(18, 4) not null default 0,
  status text not null default 'planned'
    check (status in ('planned', 'released', 'in_progress', 'completed', 'cancelled')),
  planned_start date,
  planned_end date,
  memo text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, order_number)
);

create table public.production_consumptions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  production_order_id uuid not null references public.production_orders (id) on delete cascade,
  item_id uuid not null references public.items (id),
  unit_id uuid not null references public.units (id),
  quantity numeric(18, 4) not null check (quantity > 0),
  stock_movement_id uuid references public.stock_movements (id),
  created_at timestamptz not null default now()
);

create table public.production_outputs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  production_order_id uuid not null references public.production_orders (id) on delete cascade,
  item_id uuid not null references public.items (id),
  unit_id uuid not null references public.units (id),
  quantity numeric(18, 4) not null check (quantity > 0),
  is_scrap boolean not null default false,
  stock_movement_id uuid references public.stock_movements (id),
  created_at timestamptz not null default now()
);

create table public.quality_inspections (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  inspection_number text not null,
  inspection_type text not null check (inspection_type in ('incoming', 'in_process', 'final')),
  inspection_date date not null,
  item_id uuid references public.items (id),
  reference_type text,
  reference_id uuid,
  batch_no text,
  result text not null default 'pending'
    check (result in ('pending', 'passed', 'failed', 'hold', 'rework')),
  defect_notes text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  unique (company_id, inspection_number)
);

create trigger sales_orders_updated_at before update on public.sales_orders
  for each row execute function public.set_updated_at();
create trigger delivery_challans_updated_at before update on public.delivery_challans
  for each row execute function public.set_updated_at();
create trigger sales_invoices_updated_at before update on public.sales_invoices
  for each row execute function public.set_updated_at();
create trigger bills_of_materials_updated_at before update on public.bills_of_materials
  for each row execute function public.set_updated_at();
create trigger production_orders_updated_at before update on public.production_orders
  for each row execute function public.set_updated_at();

create index sales_orders_company_idx on public.sales_orders (company_id, status);
create index production_orders_company_idx on public.production_orders (company_id, status);

alter table public.sales_orders enable row level security;
alter table public.sales_order_lines enable row level security;
alter table public.delivery_challans enable row level security;
alter table public.delivery_challan_lines enable row level security;
alter table public.sales_invoices enable row level security;
alter table public.bills_of_materials enable row level security;
alter table public.bom_lines enable row level security;
alter table public.production_orders enable row level security;
alter table public.production_consumptions enable row level security;
alter table public.production_outputs enable row level security;
alter table public.quality_inspections enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'sales_orders', 'sales_order_lines', 'delivery_challans', 'delivery_challan_lines',
    'sales_invoices', 'bills_of_materials', 'bom_lines', 'production_orders',
    'production_consumptions', 'production_outputs', 'quality_inspections'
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
