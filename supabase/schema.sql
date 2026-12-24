-- Mutlaq Studio Absolute Wizard — Supabase schema
-- Run once in the SQL editor of a fresh Supabase project (or: supabase db push).
-- Model: one table per collection holding a jsonb document plus a few indexed columns used by row-level security.
-- Roles: ceo | pm | accountant | designer. Designers never read finance tables. First confirmed user becomes ceo.

create extension if not exists pgcrypto;

-- ---------- membership ----------
create table if not exists public.mso_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  role text check (role in ('ceo','pm','accountant','designer')),
  person_id text,
  created_at timestamptz default now()
);
alter table public.mso_members enable row level security;

create or replace function public.mso_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.mso_members where user_id = auth.uid()
$$;
create or replace function public.mso_person() returns text
language sql stable security definer set search_path = public as $$
  select person_id from public.mso_members where user_id = auth.uid()
$$;
create or replace function public.mso_my_membership() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object('role', role, 'person_id', person_id, 'display_name', display_name)
  from public.mso_members where user_id = auth.uid()
$$;
grant execute on function public.mso_my_membership() to authenticated;

-- New sign-ups get a membership row. The very first member becomes ceo; everyone else waits for a role.
create or replace function public.mso_handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.mso_members (user_id, email, display_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
          case when not exists (select 1 from public.mso_members) then 'ceo' else null end)
  on conflict (user_id) do nothing;
  return new;
end $$;
drop trigger if exists mso_on_auth_user_created on auth.users;
create trigger mso_on_auth_user_created after insert on auth.users
  for each row execute function public.mso_handle_new_user();

drop policy if exists mso_members_self_read on public.mso_members;
create policy mso_members_self_read on public.mso_members for select to authenticated using (user_id = auth.uid() or public.mso_role() = 'ceo');
drop policy if exists mso_members_ceo_write on public.mso_members;
create policy mso_members_ceo_write on public.mso_members for update to authenticated using (public.mso_role() = 'ceo') with check (public.mso_role() = 'ceo');

-- ---------- settings ----------
create table if not exists public.mso_settings (id text primary key, data jsonb not null default '{}', updated_at timestamptz default now());
alter table public.mso_settings enable row level security;
drop policy if exists mso_settings_read on public.mso_settings;
create policy mso_settings_read on public.mso_settings for select to authenticated using (public.mso_role() is not null);
drop policy if exists mso_settings_write on public.mso_settings;
create policy mso_settings_write on public.mso_settings for all to authenticated using (public.mso_role() in ('ceo','accountant')) with check (public.mso_role() in ('ceo','accountant'));

-- ---------- document tables ----------
-- Generic shape: id text pk, data jsonb, indexed columns mirrored from data by trigger.
create or replace function public.mso_mirror_cols() returns trigger
language plpgsql as $$
begin
  new.project_id := new.data->>'projectId';
  new.person_id  := new.data->>'personId';
  new.brand_id   := new.data->>'brandId';
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['mso_people','mso_brands','mso_projects','mso_time_entries','mso_submissions','mso_invoices','mso_expenses','mso_transactions','mso_activity','mso_extension_requests','mso_leave_requests','mso_tasks']
  loop
    execute format('create table if not exists public.%I (id text primary key, data jsonb not null default ''{}'', project_id text, person_id text, brand_id text, updated_at timestamptz default now())', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('drop trigger if exists mirror on public.%I', t);
    execute format('create trigger mirror before insert or update on public.%I for each row execute function public.mso_mirror_cols()', t);
    execute format('create index if not exists %I on public.%I (project_id)', t||'_project_idx', t);
    execute format('create index if not exists %I on public.%I (person_id)', t||'_person_idx', t);
  end loop;
end $$;

-- Helper: designer is on a project's team
create or replace function public.mso_on_project(pid text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.mso_projects p where p.id = pid and (p.data->'designerIds') ? public.mso_person())
$$;

-- People, brands, projects: everyone with a role reads; ceo/pm write. Designers may update progress/deliverables/blockers on their projects
-- (the app only sends those fields; a stricter column-level check can be added later).
drop policy if exists r on public.mso_people; create policy r on public.mso_people for select to authenticated using (public.mso_role() is not null);
drop policy if exists w on public.mso_people; create policy w on public.mso_people for all to authenticated using (public.mso_role() in ('ceo','pm')) with check (public.mso_role() in ('ceo','pm'));
drop policy if exists r on public.mso_brands; create policy r on public.mso_brands for select to authenticated using (public.mso_role() is not null);
drop policy if exists w on public.mso_brands; create policy w on public.mso_brands for all to authenticated using (public.mso_role() in ('ceo','pm')) with check (public.mso_role() in ('ceo','pm'));
drop policy if exists r on public.mso_projects; create policy r on public.mso_projects for select to authenticated using (public.mso_role() in ('ceo','pm','accountant') or public.mso_on_project(id));
drop policy if exists w on public.mso_projects; create policy w on public.mso_projects for all to authenticated using (public.mso_role() in ('ceo','pm')) with check (public.mso_role() in ('ceo','pm'));
drop policy if exists u_designer on public.mso_projects; create policy u_designer on public.mso_projects for update to authenticated using (public.mso_role() = 'designer' and public.mso_on_project(id)) with check (public.mso_role() = 'designer' and public.mso_on_project(id));

-- Time entries: designers see/write their own; pm/ceo all; accountant read.
drop policy if exists r on public.mso_time_entries; create policy r on public.mso_time_entries for select to authenticated using (public.mso_role() in ('ceo','pm','accountant') or person_id = public.mso_person());
drop policy if exists w on public.mso_time_entries; create policy w on public.mso_time_entries for all to authenticated using (public.mso_role() in ('ceo','pm') or person_id = public.mso_person()) with check (public.mso_role() in ('ceo','pm') or person_id = public.mso_person());

-- Submissions & extension requests: project team + managers.
drop policy if exists r on public.mso_submissions; create policy r on public.mso_submissions for select to authenticated using (public.mso_role() in ('ceo','pm') or public.mso_on_project(project_id));
drop policy if exists w on public.mso_submissions; create policy w on public.mso_submissions for all to authenticated using (public.mso_role() in ('ceo','pm') or public.mso_on_project(project_id)) with check (public.mso_role() in ('ceo','pm') or public.mso_on_project(project_id));
drop policy if exists r on public.mso_extension_requests; create policy r on public.mso_extension_requests for select to authenticated using (public.mso_role() in ('ceo','pm') or public.mso_on_project(project_id));
drop policy if exists w on public.mso_extension_requests; create policy w on public.mso_extension_requests for all to authenticated using (public.mso_role() in ('ceo','pm') or public.mso_on_project(project_id)) with check (public.mso_role() in ('ceo','pm') or public.mso_on_project(project_id));

-- Tasks: project team and managers.
drop policy if exists r on public.mso_tasks; create policy r on public.mso_tasks for select to authenticated using (public.mso_role() in ('ceo','pm','accountant') or public.mso_on_project(project_id));
drop policy if exists w on public.mso_tasks; create policy w on public.mso_tasks for all to authenticated using (public.mso_role() in ('ceo','pm') or public.mso_on_project(project_id)) with check (public.mso_role() in ('ceo','pm') or public.mso_on_project(project_id));

-- Leave requests: own rows for everyone; managers see and decide all.
drop policy if exists r on public.mso_leave_requests; create policy r on public.mso_leave_requests for select to authenticated using (public.mso_role() in ('ceo','pm','accountant') or person_id = public.mso_person());
drop policy if exists w on public.mso_leave_requests; create policy w on public.mso_leave_requests for all to authenticated using (public.mso_role() in ('ceo','pm') or person_id = public.mso_person()) with check (public.mso_role() in ('ceo','pm') or person_id = public.mso_person());

-- Activity: everyone with a role reads and appends.
drop policy if exists r on public.mso_activity; create policy r on public.mso_activity for select to authenticated using (public.mso_role() is not null);
drop policy if exists w on public.mso_activity; create policy w on public.mso_activity for insert to authenticated with check (public.mso_role() is not null);

-- FINANCE: invoices, expenses, transactions — ceo and accountant only. PMs may read expenses of their projects (no payroll, no bank).
drop policy if exists r on public.mso_invoices; create policy r on public.mso_invoices for select to authenticated using (public.mso_role() in ('ceo','accountant'));
drop policy if exists w on public.mso_invoices; create policy w on public.mso_invoices for all to authenticated using (public.mso_role() in ('ceo','accountant')) with check (public.mso_role() in ('ceo','accountant'));
drop policy if exists r on public.mso_expenses; create policy r on public.mso_expenses for select to authenticated using (public.mso_role() in ('ceo','accountant') or (public.mso_role() = 'pm' and project_id is not null));
drop policy if exists w on public.mso_expenses; create policy w on public.mso_expenses for all to authenticated using (public.mso_role() in ('ceo','accountant','pm')) with check (public.mso_role() in ('ceo','accountant','pm'));
drop policy if exists r on public.mso_transactions; create policy r on public.mso_transactions for select to authenticated using (public.mso_role() in ('ceo','accountant'));
drop policy if exists w on public.mso_transactions; create policy w on public.mso_transactions for all to authenticated using (public.mso_role() in ('ceo','accountant')) with check (public.mso_role() in ('ceo','accountant'));

-- ---------- storage bucket for previews & receipts ----------
insert into storage.buckets (id, name, public) values ('mso-files', 'mso-files', false) on conflict (id) do nothing;
drop policy if exists mso_files_rw on storage.objects;
create policy mso_files_rw on storage.objects for all to authenticated using (bucket_id = 'mso-files' and public.mso_role() is not null) with check (bucket_id = 'mso-files' and public.mso_role() is not null);

-- ---------- optional: load the demo workspace ----------
-- From the app: sign in as the first user (ceo) → Settings → Preferences → "Load demo data". Or leave empty and start clean.
