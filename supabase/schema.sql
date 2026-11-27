-- OwnerView database. Run once in the Supabase SQL editor.
create table if not exists orders (
  id text primary key,                 -- e.g. ORD-089 or the Shopify order number
  public_token text not null default encode(gen_random_bytes(12), 'hex'),
  client text not null,
  client_email text,
  service text not null,
  status text not null default 'Pending',
  proof text not null default 'Not sent',
  personalisation jsonb not null default '{}',
  change_request text,
  amount numeric not null default 0,
  ordered_at date not null default current_date,
  due date,
  updated_at timestamptz not null default now()
);

create table if not exists order_events (
  id bigint generated always as identity primary key,
  order_id text references orders(id) on delete cascade,
  status text not null,
  by text not null default 'admin',    -- admin | customer | bench
  at timestamptz not null default now()
);

alter table orders enable row level security;
alter table order_events enable row level security;

-- The signed-in owner can do everything.
create policy "owner all orders" on orders for all to authenticated using (true) with check (true);
create policy "owner all events" on order_events for all to authenticated using (true) with check (true);

-- Customers (not signed in) can only use these two functions, with the order's private token.
create or replace function customer_order(p_id text, p_token text)
returns table (id text, service text, status text, proof text, personalisation jsonb, due date)
language sql security definer set search_path = public as $$
  select id, service, status, proof, personalisation, due from orders where id = p_id and public_token = p_token;
$$;

create or replace function customer_decide(p_id text, p_token text, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  update orders set
    status = case when p_approve then 'In Progress' else 'Pending' end,
    proof = case when p_approve then 'Approved' else 'Changes requested' end,
    change_request = case when p_approve then null else p_note end,
    updated_at = now()
  where id = p_id and public_token = p_token and status = 'Awaiting Approval';
  insert into order_events(order_id, status, by)
    select p_id, status, 'customer' from orders where id = p_id and public_token = p_token;
end $$;

grant execute on function customer_order(text, text) to anon;
grant execute on function customer_decide(text, text, boolean, text) to anon;
