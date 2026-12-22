-- Phase 3: Finance — journals, cash/bank, fiscal periods

create table public.fiscal_periods (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  name text not null,
  start_date date not null,
  end_date date not null,
  status text not null default 'open' check (status in ('open', 'closed')),
  closed_at timestamptz,
  closed_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  check (end_date >= start_date),
  unique (company_id, name)
);

create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  entry_number text not null,
  entry_date date not null,
  period_id uuid references public.fiscal_periods (id),
  status text not null default 'draft'
    check (status in ('draft', 'approved', 'posted', 'reversed')),
  memo text,
  source_type text,
  source_id uuid,
  posted_at timestamptz,
  posted_by uuid references auth.users (id),
  reversed_entry_id uuid references public.journal_entries (id),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, entry_number)
);

create table public.journal_lines (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  journal_entry_id uuid not null references public.journal_entries (id) on delete cascade,
  account_id uuid not null references public.accounts (id),
  description text,
  debit numeric(18, 2) not null default 0 check (debit >= 0),
  credit numeric(18, 2) not null default 0 check (credit >= 0),
  line_no int not null default 1,
  party_type text check (party_type is null or party_type in ('customer', 'supplier')),
  party_id uuid,
  created_at timestamptz not null default now(),
  check (not (debit > 0 and credit > 0)),
  check (debit > 0 or credit > 0)
);

create table public.payment_vouchers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  voucher_number text not null,
  voucher_type text not null check (voucher_type in ('receipt', 'payment')),
  voucher_date date not null,
  cash_bank_account_id uuid not null references public.accounts (id),
  party_type text check (party_type is null or party_type in ('customer', 'supplier')),
  party_id uuid,
  amount numeric(18, 2) not null check (amount > 0),
  memo text,
  status text not null default 'draft'
    check (status in ('draft', 'posted', 'reversed')),
  journal_entry_id uuid references public.journal_entries (id),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, voucher_number)
);

create trigger journal_entries_updated_at before update on public.journal_entries
  for each row execute function public.set_updated_at();
create trigger payment_vouchers_updated_at before update on public.payment_vouchers
  for each row execute function public.set_updated_at();

create index journal_entries_company_date_idx on public.journal_entries (company_id, entry_date);
create index journal_entries_status_idx on public.journal_entries (company_id, status);
create index journal_lines_entry_idx on public.journal_lines (journal_entry_id);
create index journal_lines_account_idx on public.journal_lines (account_id);
create index fiscal_periods_company_idx on public.fiscal_periods (company_id, start_date, end_date);

create or replace function public.journal_is_balanced(p_entry_id uuid)
returns boolean
language sql
stable
as $$
  select coalesce(sum(debit), 0) = coalesce(sum(credit), 0)
    and coalesce(sum(debit), 0) > 0
  from public.journal_lines
  where journal_entry_id = p_entry_id;
$$;

alter table public.fiscal_periods enable row level security;
alter table public.journal_entries enable row level security;
alter table public.journal_lines enable row level security;
alter table public.payment_vouchers enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array[
    'fiscal_periods', 'journal_entries', 'journal_lines', 'payment_vouchers'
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
