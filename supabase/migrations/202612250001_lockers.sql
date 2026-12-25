set local search_path to spacechess;
create table if not exists lockers (player text primary key references accounts(id) on delete cascade, brooks integer not null default 0 check (brooks >= 0), data text not null default '{}');
alter table lockers enable row level security;
revoke all on lockers from public, anon, authenticated;
