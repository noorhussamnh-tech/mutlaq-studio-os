-- In-app notifications per team member, with email delivery state. Email preference lives on the login.
create table if not exists notifications (
  id text primary key,
  person_id text not null,
  type text not null,
  title text not null,
  body text,
  link text,
  created_at text not null,
  read_at text,
  emailed_at text
);
create index if not exists notifications_person on notifications(person_id, created_at);
alter table users add column notify_email text not null default 'instant';   -- instant | daily | off
