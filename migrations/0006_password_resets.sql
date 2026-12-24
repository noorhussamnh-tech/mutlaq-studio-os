-- One-time password reset tokens (emailed when the mail service is connected; otherwise the director sets a temporary password).
create table if not exists password_resets (
  token text primary key,
  user_id text not null,
  created_at text not null,
  expires_at text not null,
  used_at text
);
