-- Applied as migration "rolling_block_windows": leagues.start_date, cr_windows() (4 rolling 4-card windows, draft opens 6 days before first card), cr_start_draft honours start_date.
alter table public.leagues add column if not exists start_date date;
-- See live function bodies cr_windows() and cr_start_draft(uuid) in the database.
