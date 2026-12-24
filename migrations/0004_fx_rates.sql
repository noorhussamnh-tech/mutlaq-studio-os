-- Daily exchange rates (units of each currency per 1 USD), one row per day.
create table if not exists fx_rates (
  date text primary key,
  base text not null default 'USD',
  rates text not null,
  source text,
  fetched_at text not null
);
