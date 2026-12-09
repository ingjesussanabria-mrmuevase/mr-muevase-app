-- =========================================================================
-- MR. MUÉVASE — SINCRONIZACIÓN DE PROGRESO EN LA NUBE (BLOQUE 2)
-- Permite que los miembros conserven su XP, Monedas, Racha, Checks, Pasos
-- e Inventarios aunque cambien de celular o inicien sesión en computadora.
--
-- Instrucciones:
-- 1. Ve a Supabase -> SQL Editor -> New query (+)
-- 2. Pega todo este archivo y presiona "Run"
-- =========================================================================

create table if not exists public.user_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  xp integer not null default 50 check (xp >= 0 and xp <= 1000000),
  coins integer not null default 50 check (coins >= 0 and coins <= 1000000),
  streak integer not null default 1 check (streak >= 1 and streak <= 10000),
  last_active_date text not null default '' check (char_length(last_active_date) <= 20),
  progress_json jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_progress enable row level security;

drop policy if exists "Users read own progress" on public.user_progress;
create policy "Users read own progress"
  on public.user_progress for select
  using (auth.uid() = user_id);

drop policy if exists "Users insert own progress" on public.user_progress;
create policy "Users insert own progress"
  on public.user_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users update own progress" on public.user_progress;
create policy "Users update own progress"
  on public.user_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

revoke all on public.user_progress from anon, authenticated;
grant select, insert, update on public.user_progress to authenticated;

-- Límite anti-abuso de tamaño en progress_json (máx. 32 KB por usuario)
alter table public.user_progress
  drop constraint if exists chk_progress_json_size,
  add constraint chk_progress_json_size check (octet_length(progress_json::text) <= 32768);

-- Columna independiente para la foto de compromiso (nunca se borra al guardar progreso ni compite por los 32 KB)
alter table public.user_progress
  add column if not exists commitment_photo text default null;

alter table public.user_progress
  drop constraint if exists chk_commitment_photo_size,
  add constraint chk_commitment_photo_size check (commitment_photo is null or octet_length(commitment_photo) <= 24576);

-- Migrar cualquier foto previamente guardada dentro de progress_json hacia commitment_photo
update public.user_progress
set commitment_photo = progress_json->>'photoDataUrl'
where commitment_photo is null
  and progress_json ? 'photoDataUrl'
  and length(coalesce(progress_json->>'photoDataUrl', '')) > 0
  and octet_length(progress_json->>'photoDataUrl') <= 24576;
