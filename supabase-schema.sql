-- =========================================================================
-- MR. MUÉVASE RPG — ESQUEMA OFICIAL DE SUPABASE (POSTGRES + ROW LEVEL SECURITY)
-- Instrucciones:
-- 1. Crea un proyecto gratis en https://supabase.com
-- 2. Ve a "SQL Editor" -> "New query"
-- 3. Pega todo este archivo y presiona "Run"
-- 4. Luego ejecuta al final la línea para hacer tu correo Admin User
-- =========================================================================

-- 1. TABLA DE PERFILES Y ROLES (member / admin)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  phone text,
  profile_type text default 'Quiero Ser Feliz',
  goal_kg text default 'Sentirme pleno, delgado y feliz',
  role text not null default 'member' check (role in ('member', 'admin')),
  xp integer not null default 50,
  coins integer not null default 50,
  streak integer not null default 1,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Función auxiliar para verificar si el usuario actual es Admin
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Políticas de seguridad (RLS) para profiles
drop policy if exists "Users read own profile or admin reads all" on public.profiles;
create policy "Users read own profile or admin reads all"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id and role = 'member');

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()))
    or public.is_admin()
  );

-- 2. TABLA CRM DE NUEVOS INGRESOS (SOLO ADMIN PUEDE VER TODOS)
create table if not exists public.leads_crm (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  phone text not null,
  profile_type text,
  goal_kg text,
  stage text not null default '🆕 Nuevo Ingreso',
  notes text default '',
  created_at timestamptz not null default now()
);

alter table public.leads_crm enable row level security;

drop policy if exists "Authenticated users can submit their own lead" on public.leads_crm;
create policy "Authenticated users can submit their own lead"
  on public.leads_crm for insert
  with check (auth.uid() = user_id);

drop policy if exists "Only admin reads all CRM leads" on public.leads_crm;
create policy "Only admin reads all CRM leads"
  on public.leads_crm for select
  using (public.is_admin() or auth.uid() = user_id);

drop policy if exists "Only admin updates CRM stages" on public.leads_crm;
create policy "Only admin updates CRM stages"
  on public.leads_crm for update
  using (public.is_admin());

-- 3. TABLA DE EVENTOS WELLNESS Y SALIDAS EN GRUPO
create table if not exists public.wellness_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  event_date text not null,
  location text not null,
  category text not null default 'Caminata Grupal',
  description text not null default '',
  attendees_count integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.wellness_events enable row level security;

drop policy if exists "Anyone reads active wellness events" on public.wellness_events;
create policy "Anyone reads active wellness events"
  on public.wellness_events for select
  using (is_active = true);

drop policy if exists "Only admin manages wellness events" on public.wellness_events;
create policy "Only admin manages wellness events"
  on public.wellness_events for all
  using (public.is_admin())
  with check (public.is_admin());

-- Confirmaciones de asistencia (RSVP)
create table if not exists public.event_rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.wellness_events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(event_id, user_id)
);

alter table public.event_rsvps enable row level security;

drop policy if exists "Users read own RSVPs or admin reads all" on public.event_rsvps;
create policy "Users read own RSVPs or admin reads all"
  on public.event_rsvps for select
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users toggle own RSVP" on public.event_rsvps;
create policy "Users toggle own RSVP"
  on public.event_rsvps for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users delete own RSVP" on public.event_rsvps;
create policy "Users delete own RSVP"
  on public.event_rsvps for delete
  using (auth.uid() = user_id);

-- 4. TABLA DE BLOG GLOBAL DE LA COMUNIDAD
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  author_name text not null,
  profile_tag text default 'Comunidad Mr. Muévase',
  category text not null default 'Avance de Peso y Hábitos',
  milestone text default '⚡ Felicidad = Progreso',
  title text not null,
  content text not null,
  is_featured boolean not null default false,
  fire_count integer not null default 1,
  heart_count integer not null default 1,
  clap_count integer not null default 1,
  created_at timestamptz not null default now()
);

alter table public.blog_posts enable row level security;

drop policy if exists "Anyone reads community blog" on public.blog_posts;
create policy "Anyone reads community blog"
  on public.blog_posts for select
  using (true);

drop policy if exists "Authenticated users publish blog posts" on public.blog_posts;
create policy "Authenticated users publish blog posts"
  on public.blog_posts for insert
  with check (auth.uid() = user_id);

-- 5. SEMILLA INICIAL DE EVENTOS OFICIALES MR. MUÉVASE
insert into public.wellness_events (title, event_date, location, category, description, attendees_count)
values
  ('🔥 En Vivo de Entrenamiento Mr. Muévase', 'Lun a Vie y Dom • 19:30 hrs (CDMX)', 'TikTok Live @mr_muevase (Sábado descanso)', 'Live Entrenamiento', 'Entrenamiento adaptado en comunidad de Lunes a Viernes y Domingos a las 19:30 hrs (hora CDMX). ¡Solo descansamos los sábados!', 185),
  ('👟 Salida a Caminar en Grupo — Turno Mañana', 'Sábados • 09:00 hrs (CDMX)', 'Salida Comunitaria 3K / 5K (Pasos de Bebé)', 'Caminata Grupal', 'Salida sabatina matutina adaptada para todos los niveles (Grado I, II, III y familias).', 48),
  ('🌇 Salida a Caminar en Grupo — Turno Tarde', 'Sábados • 17:00 hrs (CDMX)', 'Salida Comunitaria 3K / 5K (Pasos de Bebé)', 'Caminata Grupal', 'Únete a la salida sabatina de las 17:00 hrs para cerrar el sábado en movimiento y comunidad.', 36),
  ('🧘‍♂️ Meditación y Convivencia Sin Azúcar (Próximos)', 'Aviso en Vivo • Próximamente', 'Notificación Oficial de la Comunidad', 'Wellness & Comunidad', 'Las fechas especiales de meditación guiada y convivencias saludables se notificarán aquí en tiempo real.', 64)
on conflict do nothing;

-- 6. PERMISOS DE TABLA PARA ROLES ANON Y AUTHENTICATED (CONTROLADOS POR RLS)
grant usage on schema public to anon, authenticated;
grant select on public.wellness_events, public.blog_posts to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.leads_crm, public.wellness_events, public.event_rsvps, public.blog_posts to authenticated;

-- =========================================================================
-- IMPORTANTE: Después de registrarte con TU correo en la app, ejecuta esta
-- consulta reemplazando TU_CORREO por tu correo real para convertirte en ADMIN:
--
-- update public.profiles set role = 'admin' where email = 'TU_CORREO@ejemplo.com';
-- =========================================================================
