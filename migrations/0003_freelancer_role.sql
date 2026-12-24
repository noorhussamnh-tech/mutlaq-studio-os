-- Allow the freelancer role. SQLite cannot edit a CHECK constraint, so the users table is rebuilt.
-- Sessions are recreated empty: everyone signs in once more after this migration.
create table users_new (
  id text primary key,
  email text not null unique,
  pass_hash text not null,
  salt text not null,
  display_name text,
  role text check (role in ('ceo','pm','accountant','designer','freelancer')),
  person_id text,
  created_at text not null,
  requested_role text,
  requested_title text,
  requested_team text,
  status text not null default 'active',
  approved_by text,
  approved_at text,
  decline_reason text
);
insert into users_new (id, email, pass_hash, salt, display_name, role, person_id, created_at, requested_role, requested_title, requested_team, status, approved_by, approved_at, decline_reason)
  select id, email, pass_hash, salt, display_name, role, person_id, created_at, requested_role, requested_title, requested_team, status, approved_by, approved_at, decline_reason from users;
drop table sessions;
drop table users;
alter table users_new rename to users;
create table sessions (
  token text primary key,
  user_id text not null references users(id) on delete cascade,
  created_at text not null,
  expires_at text not null
);
create index if not exists sessions_user on sessions(user_id);
