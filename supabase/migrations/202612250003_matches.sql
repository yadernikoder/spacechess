set local search_path to spacechess;
create table if not exists matches (id text primary key, w text not null, b text not null, ended bigint not null, info text not null, film text not null);
create index if not exists matches_w on matches(w, ended desc);
create index if not exists matches_b on matches(b, ended desc);
alter table matches enable row level security;
revoke all on matches from public, anon, authenticated;
