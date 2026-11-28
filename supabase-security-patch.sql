-- =========================================================================
-- MR. MUÉVASE — PARCHE DE BLINDAJE DE SEGURIDAD PRE-LANZAMIENTO (SUPABASE)
-- Copia y pega TODO este archivo en Supabase -> SQL Editor -> New query -> Run
-- =========================================================================

-- 1. ENDURECER public.is_admin() CON search_path FIJO Y PERMISOS MÍNIMOS
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. PROTEGER COLUMNAS SENSIBLES EN public.profiles (role y email inmutables para usuarios)
create or replace function public.protect_profile_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() and coalesce(auth.role(), '') <> 'service_role' then
    if new.role is distinct from old.role then
      raise exception 'No autorizado para cambiar role';
    end if;
    if new.email is distinct from old.email then
      raise exception 'No autorizado para cambiar email';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_sensitive_columns on public.profiles;
create trigger trg_protect_profile_sensitive_columns
  before update on public.profiles
  for each row execute function public.protect_profile_sensitive_columns();

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (auth.uid() = id or public.is_admin());

-- 3. TRIGGER AUTOMÁTICO EN SERVIDOR AL CREAR CUENTA EN auth.users
-- Crea automáticamente el perfil (role='member') y el registro en leads_crm
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_name text;
  v_phone text;
  v_profile text;
  v_goal text;
begin
  v_name := left(coalesce(nullif(trim(new.raw_user_meta_data->>'name'), ''), split_part(new.email, '@', 1)), 80);
  v_phone := left(coalesce(new.raw_user_meta_data->>'phone', ''), 25);
  v_profile := left(coalesce(new.raw_user_meta_data->>'profile_type', 'Quiero Ser Feliz'), 60);
  v_goal := left(coalesce(new.raw_user_meta_data->>'goal_kg', 'Sentirme pleno, delgado y feliz'), 120);

  insert into public.profiles (id, email, name, phone, profile_type, goal_kg, role)
  values (new.id, lower(new.email), v_name, v_phone, v_profile, v_goal, 'member')
  on conflict (id) do nothing;

  insert into public.leads_crm (user_id, name, email, phone, profile_type, goal_kg, stage, notes)
  values (new.id, v_name, lower(new.email), coalesce(nullif(v_phone, ''), 'Sin teléfono'), v_profile, v_goal, '🆕 Nuevo Ingreso', '')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

-- Limpiar posibles duplicados en leads_crm antes de añadir UNIQUE(user_id)
delete from public.leads_crm a
using public.leads_crm b
where a.user_id is not null and a.user_id = b.user_id and a.created_at > b.created_at;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'leads_crm_user_id_unique'
  ) then
    alter table public.leads_crm add constraint leads_crm_user_id_unique unique (user_id);
  end if;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- 4. ENDURECER POLÍTICAS RLS DE leads_crm (SOLO ADMIN LEE/ACTUALIZA/BORRA)
drop policy if exists "Only admin reads all CRM leads" on public.leads_crm;
create policy "Only admin reads all CRM leads"
  on public.leads_crm for select
  using (public.is_admin());

drop policy if exists "Authenticated users can submit their own lead" on public.leads_crm;
create policy "Authenticated users can submit their own lead"
  on public.leads_crm for insert
  with check (
    auth.uid() = user_id
    and stage = '🆕 Nuevo Ingreso'
    and coalesce(notes, '') = ''
  );

drop policy if exists "Only admin deletes CRM leads" on public.leads_crm;
create policy "Only admin deletes CRM leads"
  on public.leads_crm for delete
  using (public.is_admin());

-- 5. ENDURECER POLÍTICAS RLS DE blog_posts + MODERACIÓN ADMIN + ANTI-SPAM (MÁX 3 POSTS/HORA)
drop policy if exists "Authenticated users publish blog posts" on public.blog_posts;
create policy "Authenticated users publish blog posts"
  on public.blog_posts for insert
  with check (
    auth.uid() = user_id
    and is_featured = false
    and fire_count = 1
    and heart_count = 1
    and clap_count = 1
  );

drop policy if exists "Admin or owner deletes blog posts" on public.blog_posts;
create policy "Admin or owner deletes blog posts"
  on public.blog_posts for delete
  using (public.is_admin() or auth.uid() = user_id);

drop policy if exists "Only admin updates blog posts" on public.blog_posts;
create policy "Only admin updates blog posts"
  on public.blog_posts for update
  using (public.is_admin());

create or replace function public.enforce_blog_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  recent_count integer;
begin
  if public.is_admin() then
    return new;
  end if;
  select count(*) into recent_count
  from public.blog_posts
  where user_id = new.user_id
    and created_at > now() - interval '1 hour';
  if recent_count >= 3 then
    raise exception 'Límite alcanzado: máximo 3 publicaciones por hora.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_blog_rate_limit on public.blog_posts;
create trigger trg_enforce_blog_rate_limit
  before insert on public.blog_posts
  for each row execute function public.enforce_blog_rate_limit();

-- 6. RESTRICCIONES CHECK DE LONGITUD ANTI-ABUSO
alter table public.profiles
  drop constraint if exists chk_profiles_len,
  add constraint chk_profiles_len check (
    char_length(name) <= 80 and char_length(email) <= 120 and coalesce(char_length(phone), 0) <= 25 and coalesce(char_length(goal_kg), 0) <= 120
  );

alter table public.leads_crm
  drop constraint if exists chk_leads_len,
  add constraint chk_leads_len check (
    char_length(name) <= 80 and char_length(email) <= 120 and char_length(phone) <= 25 and coalesce(char_length(notes), 0) <= 500
  );

alter table public.blog_posts
  drop constraint if exists chk_blog_len,
  add constraint chk_blog_len check (
    char_length(author_name) <= 80 and char_length(title) <= 140 and char_length(content) <= 1500
  );

alter table public.wellness_events
  drop constraint if exists chk_events_len,
  add constraint chk_events_len check (
    char_length(title) <= 140 and char_length(description) <= 1000
  );

-- 7. MÍNIMO PRIVILEGIO EN GRANTS POR TABLA
revoke all on public.profiles, public.leads_crm, public.wellness_events, public.event_rsvps, public.blog_posts from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.wellness_events, public.blog_posts to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.leads_crm to authenticated;
grant select, insert, update, delete on public.wellness_events to authenticated;
grant select, insert, delete on public.event_rsvps to authenticated;
grant select, insert, update, delete on public.blog_posts to authenticated;
