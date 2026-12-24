-- Brute-force throttle: failed sign-ins per email and per address, in 15-minute windows.
create table if not exists login_attempts (
  key text primary key,
  count integer not null default 0,
  window_start text not null
);
