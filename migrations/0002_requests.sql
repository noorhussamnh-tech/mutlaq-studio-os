-- Self-service sign-up: what the person asked for, and who approved it.
alter table users add column requested_role text;
alter table users add column requested_title text;
alter table users add column requested_team text;
alter table users add column status text not null default 'active';   -- active | pending | declined
alter table users add column approved_by text;
alter table users add column approved_at text;
alter table users add column decline_reason text;
