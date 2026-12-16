-- PAHAM HIV: tabel database & fungsi Admin (jalankan di Supabase > SQL Editor > New query > Run)
-- Aman dijalankan ulang pada database yang sudah ada (idempotent).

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
  hidden_from_leaderboard boolean not null default false,
  created_at timestamptz default now()
);

-- Migrasi aman jika tabel scores sudah dibuat sebelumnya
alter table scores
  add column if not exists hidden_from_leaderboard boolean not null default false;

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

-- Konfigurasi internal Admin (terkunci dari publik / anon)
create table if not exists admin_config (
  key text primary key,
  value text not null,
  updated_at timestamptz default now()
);

-- Ganti kode akses admin di sini sebelum menjalankan SQL (default: PAHAMHIV2026)
insert into admin_config (key, value)
values ('admin_passcode', 'PAHAMHIV2026')
on conflict (key) do nothing;

alter table participants enable row level security;
alter table scores enable row level security;
alter table posttests enable row level security;
alter table admin_config enable row level security;

-- Hak akses minimum tabel untuk pengunjung (anon) via Supabase Data API
grant usage on schema public to anon;
revoke all on table participants from anon, authenticated;
revoke all on table scores from anon, authenticated;
revoke all on table posttests from anon, authenticated;
revoke all on table admin_config from anon, authenticated;
grant insert on table participants to anon;
grant select, insert on table scores to anon;
grant insert on table posttests to anon;
grant usage on all sequences in schema public to anon;

-- Indeks parsial untuk query leaderboard publik (hanya skor aktif)
create index if not exists scores_active_leaderboard_idx
  on scores (score desc, duration_ms asc, created_at asc)
  where hidden_from_leaderboard = false;

-- Pengunjung website hanya boleh MENAMBAH data.
drop policy if exists "tambah participants" on participants;
create policy "tambah participants" on participants for insert to anon with check (true);

drop policy if exists "tambah scores" on scores;
create policy "tambah scores" on scores for insert to anon with check (true);

drop policy if exists "tambah posttests" on posttests;
create policy "tambah posttests" on posttests for insert to anon with check (true);

-- Publik hanya bisa membaca skor yang TIDAK disembunyikan (hidden_from_leaderboard = false).
-- Identitas lengkap (participants), Post-Test, dan skor arsip hanya bisa dibaca Admin lewat RPC.
drop policy if exists "baca scores" on scores;
create policy "baca scores" on scores
  for select to anon
  using (coalesce(hidden_from_leaderboard, false) = false);

-- RPC 1: Ambil seluruh data responden, nilai game (termasuk arsip), dan post-test untuk Admin
create or replace function admin_get_dashboard(p_passcode text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected text;
begin
  select value into v_expected from admin_config where key = 'admin_passcode';
  if v_expected is null or p_passcode is distinct from v_expected then
    raise exception 'UNAUTHORIZED';
  end if;

  return jsonb_build_object(
    'participants', coalesce((
      select jsonb_agg(row_to_json(p) order by p.created_at desc)
      from participants p
    ), '[]'::jsonb),
    'scores', coalesce((
      select jsonb_agg(row_to_json(s) order by s.created_at desc)
      from scores s
    ), '[]'::jsonb),
    'posttests', coalesce((
      select jsonb_agg(row_to_json(pt) order by pt.created_at desc)
      from posttests pt
    ), '[]'::jsonb)
  );
end;
$$;

-- RPC 2: Soft-reset leaderboard publik (sembunyikan dari user tanpa menghapus data di database)
create or replace function admin_reset_leaderboard(p_passcode text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected text;
  v_count int;
begin
  select value into v_expected from admin_config where key = 'admin_passcode';
  if v_expected is null or p_passcode is distinct from v_expected then
    raise exception 'UNAUTHORIZED';
  end if;

  update scores
     set hidden_from_leaderboard = true
   where coalesce(hidden_from_leaderboard, false) = false;

  get diagnostics v_count = row_count;

  return jsonb_build_object(
    'archived_count', v_count,
    'reset_at', now()
  );
end;
$$;

grant execute on function admin_get_dashboard(text) to anon;
grant execute on function admin_reset_leaderboard(text) to anon;

-- RPC 3: Hapus permanen 1 data responden (beserta skor & posttest terkait) atau 1 baris skor oleh Admin
create or replace function admin_delete_record(p_passcode text, p_kind text, p_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_expected text;
  v_del_participants int := 0;
  v_del_scores int := 0;
  v_del_posttests int := 0;
begin
  select value into v_expected from admin_config where key = 'admin_passcode';
  if v_expected is null or p_passcode is distinct from v_expected then
    raise exception 'UNAUTHORIZED';
  end if;

  if p_id is null or length(trim(p_id)) = 0 then
    raise exception 'INVALID_ID';
  end if;

  if p_kind = 'participant' then
    delete from posttests where participant_id = p_id;
    get diagnostics v_del_posttests = row_count;

    delete from scores where participant_id = p_id;
    get diagnostics v_del_scores = row_count;

    delete from participants where id = p_id;
    get diagnostics v_del_participants = row_count;
  elsif p_kind = 'score' then
    delete from scores where id = p_id;
    get diagnostics v_del_scores = row_count;
  else
    raise exception 'INVALID_KIND';
  end if;

  return jsonb_build_object(
    'deleted_participants', v_del_participants,
    'deleted_scores', v_del_scores,
    'deleted_posttests', v_del_posttests
  );
end;
$$;

revoke execute on function admin_delete_record(text, text, text) from public, authenticated;
grant execute on function admin_delete_record(text, text, text) to anon;
