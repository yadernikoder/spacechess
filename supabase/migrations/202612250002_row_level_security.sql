set local search_path to spacechess;
alter table accounts enable row level security;
alter table sessions enable row level security;
alter table limits enable row level security;
alter table games enable row level security;
alter table ratings enable row level security;
