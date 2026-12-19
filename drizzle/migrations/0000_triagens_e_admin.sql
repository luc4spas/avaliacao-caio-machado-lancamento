create type public.app_role as enum ('admin');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.grant_admin_by_email()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) in ('lpas.lucas@gmail.com') then
    insert into public.user_roles(user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
create trigger on_auth_user_admin after insert on auth.users for each row execute function public.grant_admin_by_email();
insert into public.user_roles(user_id, role) select id, 'admin' from auth.users where lower(email) = 'lpas.lucas@gmail.com' on conflict do nothing;

create table public.triagens (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  patient_name text not null default '',
  patient_email text not null default '',
  patient_whatsapp text not null default '',
  lgpd_consent boolean not null default false,
  answers jsonb not null default '[]'::jsonb,
  total_score integer not null check (total_score between 0 and 40),
  inattention_score integer not null check (inattention_score between 0 and 24),
  hyperactivity_score integer not null check (hyperactivity_score between 0 and 16),
  risk_level text not null check (risk_level in ('baixo','moderado','alto')),
  crm_status text not null default 'novo' check (crm_status in ('novo','em_contato','agendado','avaliado','arquivado')),
  internal_notes text not null default ''
);
grant insert on public.triagens to anon, authenticated;
grant select, update, delete on public.triagens to authenticated;
grant all on public.triagens to service_role;
alter table public.triagens enable row level security;
create policy "public insert" on public.triagens for insert to anon, authenticated
  with check (crm_status = 'novo' and internal_notes = '' and lgpd_consent = true);
create policy "admin select" on public.triagens for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin update" on public.triagens for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin delete" on public.triagens for delete to authenticated using (public.has_role(auth.uid(), 'admin'));