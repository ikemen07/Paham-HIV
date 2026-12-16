-- PAHAM HIV: tabel database (jalankan sekali di Supabase > SQL Editor > New query > Run)

create table if not exists participants (
  id text primary key,
  nama text,
  jk text,
  umur text,
  status text,
  domisili text,
  tanggal text,
  consent boolean,
  consent_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists scores (
  id text primary key,
  participant_id text,
  name text,
  jk text,
  game text,
  score int check (score between 0 and 100),
  duration_ms int check (duration_ms >= 0),
  created_at timestamptz default now()
);

create table if not exists posttests (
  id bigint generated always as identity primary key,
  participant_id text,
  score int,
  correct int,
  total int,
  answers jsonb,
  gform_confirmed boolean,
  created_at timestamptz default now()
);

alter table participants enable row level security;
alter table scores enable row level security;
alter table posttests enable row level security;

-- Pengunjung website hanya boleh MENAMBAH data.
create policy "tambah participants" on participants for insert to anon with check (true);
create policy "tambah scores"       on scores       for insert to anon with check (true);
create policy "tambah posttests"    on posttests    for insert to anon with check (true);

-- Hanya skor yang boleh DIBACA umum (untuk leaderboard).
-- Identitas lengkap (participants) dan Post-Test tidak bisa dibaca pengunjung;
-- hanya kamu lewat dashboard Supabase.
create policy "baca scores" on scores for select to anon using (true);
