-- Mutlaq Studio Absolute Wizzard — D1 schema
create table if not exists users (
  id text primary key,
  email text not null unique,
  pass_hash text not null,
  salt text not null,
  display_name text,
  role text check (role in ('ceo','pm','accountant','designer')),
  person_id text,
  created_at text not null
);
create table if not exists sessions (
  token text primary key,
  user_id text not null references users(id) on delete cascade,
  created_at text not null,
  expires_at text not null
);
create index if not exists sessions_user on sessions(user_id);
create table if not exists settings (id text primary key, data text not null, updated_at text not null);
create table if not exists docs (
  collection text not null,
  id text not null,
  data text not null,
  project_id text,
  person_id text,
  brand_id text,
  updated_at text not null,
  primary key (collection, id)
);
create index if not exists docs_project on docs(collection, project_id);
create index if not exists docs_person on docs(collection, person_id);
