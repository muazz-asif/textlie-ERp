-- Phase 4: Inventory & procurement

create table public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  po_number text not null,
  supplier_id uuid not null references public.suppliers (id),
  order_date date not null,
  expected_date date,
  status text not null default 'draft'
    check (status in ('draft', 'approved', 'partial', 'received', 'cancelled')),
  memo text,
  total_amount numeric(18, 2) not null default 0,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, po_number)
);

create table public.purchase_order_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  purchase_order_id uuid not null references public.purchase_orders (id) on delete cascade,
  item_id uuid not null references public.items (id),
  unit_id uuid not null references public.units (id),
  quantity numeric(18, 4) not null check (quantity > 0),
  received_qty numeric(18, 4) not null default 0,
  unit_price numeric(18, 4) not null default 0,
  line_total numeric(18, 2) not null default 0,
  line_no int not null default 1
);

create table public.goods_receipts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  grn_number text not null,
  purchase_order_id uuid references public.purchase_orders (id),
  supplier_id uuid not null references public.suppliers (id),
  warehouse_id uuid not null references public.warehouses (id),
  receipt_date date not null,
  status text not null default 'draft'
    check (status in ('draft', 'posted', 'cancelled')),
  memo text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, grn_number)
);

create table public.goods_receipt_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  goods_receipt_id uuid not null references public.goods_receipts (id) on delete cascade,
  purchase_order_line_id uuid references public.purchase_order_lines (id),
  item_id uuid not null references public.items (id),
  unit_id uuid not null references public.units (id),
  quantity numeric(18, 4) not null check (quantity > 0),
  unit_cost numeric(18, 4) not null default 0,
  batch_no text,
  lot_no text,
  line_no int not null default 1
);

create table public.supplier_invoices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  invoice_number text not null,
  supplier_id uuid not null references public.suppliers (id),
  goods_receipt_id uuid references public.goods_receipts (id),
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

create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  movement_number text not null,
  movement_type text not null check (movement_type in (
    'receipt', 'issue', 'transfer', 'adjustment', 'production_in', 'production_out', 'sales_out', 'return_in'
  )),
  movement_date date not null,
  warehouse_id uuid not null references public.warehouses (id),
  to_warehouse_id uuid references public.warehouses (id),
  item_id uuid not null references public.items (id),
  unit_id uuid not null references public.units (id),
  quantity numeric(18, 4) not null,
  unit_cost numeric(18, 4) not null default 0,
  batch_no text,
  lot_no text,
  shade text,
  size_code text,
  grade text,
  reference_type text,
  reference_id uuid,
  memo text,
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  unique (company_id, movement_number)
);

create table public.stock_balances (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  warehouse_id uuid not null references public.warehouses (id),
  item_id uuid not null references public.items (id),
  quantity numeric(18, 4) not null default 0,
  value_amount numeric(18, 2) not null default 0,
  updated_at timestamptz not null default now(),
  unique (company_id, warehouse_id, item_id)
);

create trigger purchase_orders_updated_at before update on public.purchase_orders
  for each row execute function public.set_updated_at();
create trigger goods_receipts_updated_at before update on public.goods_receipts
  for each row execute function public.set_updated_at();
create trigger supplier_invoices_updated_at before update on public.supplier_invoices
  for each row execute function public.set_updated_at();

create index stock_movements_item_idx on public.stock_movements (company_id, item_id, movement_date);
create index stock_balances_lookup_idx on public.stock_balances (company_id, warehouse_id, item_id);
create index purchase_orders_company_idx on public.purchase_orders (company_id, status);

alter table public.purchase_orders enable row level security;
alter table public.purchase_order_lines enable row level security;
alter table public.goods_receipts enable row level security;
alter table public.goods_receipt_lines enable row level security;
alter table public.supplier_invoices enable row level security;
alter table public.stock_movements enable row level security;
alter table public.stock_balances enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'purchase_orders', 'purchase_order_lines', 'goods_receipts', 'goods_receipt_lines',
    'supplier_invoices', 'stock_movements', 'stock_balances'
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
