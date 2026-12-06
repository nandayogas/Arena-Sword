-- ===== Setup database Supabase untuk Arena-Sword =====
-- Cara pakai: buka Supabase > SQL Editor > New query > tempel semua isi file ini > Run.
-- Catatan: kebijakan akses di bawah dibuat terbuka supaya mudah diuji.
-- Ketatkan sebelum game dipublikasikan luas.

-- 1. Tabel kartu (data 8 karakter)
create table if not exists cards (
  id       text primary key,
  name     text not null,
  cost     int  not null check (cost between 2 and 6),
  hp       int  not null,
  damage   int  not null,
  speed    int  not null,
  range    int  not null,
  icon     text not null
);

-- 2. Tabel room pertandingan
create table if not exists rooms (
  id          uuid primary key default gen_random_uuid(),
  player1_id  uuid,
  player2_id  uuid,
  status      text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  created_at  timestamptz not null default now()
);

-- 3. Tabel kondisi pertandingan (diperbarui sekitar 10x per detik saat multiplayer aktif)
create table if not exists game_state (
  room_id          uuid primary key references rooms(id) on delete cascade,
  player1_towers   jsonb not null default '[]',
  player2_towers   jsonb not null default '[]',
  units            jsonb not null default '[]',
  player1_mana     real  not null default 5,
  player2_mana     real  not null default 5,
  timer            real  not null default 180,
  updated_at       timestamptz not null default now()
);

-- 4. Data 8 karakter (harus sama dengan js/cards.js)
insert into cards (id, name, cost, hp, damage, speed, range, icon) values
  ('ksatria_baja',     'Ksatria Baja',     4, 900,  60,  40, 34,  '🛡️'),
  ('pemanah_rimba',    'Pemanah Rimba',    3, 300,  70,  60, 170, '🏹'),
  ('golem_batu',       'Golem Batu',       6, 2000, 180, 22, 40,  '🪨'),
  ('penyihir_api',     'Penyihir Api',     5, 350,  90,  45, 150, '🔥'),
  ('pasukan_bayangan', 'Pasukan Bayangan', 3, 150,  40,  75, 30,  '🌑'),
  ('raksasa_es',       'Raksasa Es',       5, 1200, 80,  26, 36,  '❄️'),
  ('dokter_perang',    'Dokter Perang',    4, 450,  0,   42, 140, '⛑️'),
  ('naga_kecil',       'Naga Kecil',       4, 500,  55,  55, 110, '🐉')
on conflict (id) do nothing;

-- 5. Keamanan dasar (mode prototipe: semua orang boleh baca, tulis, dan ubah)
alter table cards      enable row level security;
alter table rooms      enable row level security;
alter table game_state enable row level security;

create policy "prototipe: baca kartu"   on cards      for select using (true);
create policy "prototipe: semua rooms"  on rooms      for all using (true) with check (true);
create policy "prototipe: semua state"  on game_state for all using (true) with check (true);

-- 6. Aktifkan realtime untuk game_state dan rooms (dipakai di Fase 2)
alter publication supabase_realtime add table game_state;
alter publication supabase_realtime add table rooms;
