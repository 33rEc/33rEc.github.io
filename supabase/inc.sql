-- 33r · «33r Inc» (equipo de agentes de contenido y redes). Se ejecuta DESPUÉS de control.sql (usa ctl_is_admin y ctl_clients).
-- Repetible. Solo crea objetos ctl_inc_* y el bucket privado `inc-files`. Daniel y Juan (ctl_admins) tienen el mismo acceso.

-- Brief estratégico (uno por cliente). Nada se produce con Higgsfield hasta que Daniel y Juan lo aprueben.
create table if not exists ctl_inc_briefs (
  client_id uuid primary key references ctl_clients(id) on delete cascade,
  giro text, objetivo text, publico text, voz text, oferta text, restricciones text, metricas text,
  target_reels int not null default 8, target_posts int not null default 10, target_stories int not null default 20,
  credits_month numeric(7,2) not null default 80,
  approved_dani timestamptz, approved_juan timestamptz,
  updated_at timestamptz not null default now(), updated_by text
);

-- Pedidos al equipo (pieza del calendario, producción especial con tope de créditos, edición de material real…).
create table if not exists ctl_inc_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references ctl_clients(id) on delete cascade,
  kind text not null default 'pieza' check (kind in ('pieza','produccion_especial','edicion_material','otro')),
  title text not null, detail text,
  credit_cap numeric(7,2),                       -- tope de créditos (solo producción especial)
  status text not null default 'nuevo' check (status in ('nuevo','en_curso','entregado','cancelado')),
  requested_by text, delivered_note text,
  created_at timestamptz not null default now()
);

-- Archivos subidos (material real, logos, manual de marca, exports de métricas). Viven en el bucket privado `inc-files`.
create table if not exists ctl_inc_files (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references ctl_clients(id) on delete cascade,
  request_id uuid references ctl_inc_requests(id) on delete set null,
  name text not null, path text not null, mime text, size_bytes bigint,
  kind text not null default 'foto' check (kind in ('foto','video','logo','manual_marca','metricas','otro')),
  context text, uploaded_by text,
  created_at timestamptz not null default now()
);

-- Libro de créditos de Higgsfield: «plan» = reparto aprobado; «gasto» = lo realmente generado. Tope: credits_month del brief (80).
create table if not exists ctl_inc_credits (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references ctl_clients(id) on delete cascade,
  month text not null check (month ~ '^\d{4}-\d{2}$'),
  kind text not null default 'plan' check (kind in ('plan','gasto')),
  concept text not null, credits numeric(7,2) not null check (credits >= 0),
  request_id uuid references ctl_inc_requests(id) on delete set null,
  no_objective boolean not null default false,   -- gasto sin brief aprobado: queda marcado a la vista
  by_user text, created_at timestamptz not null default now()
);

-- Laboratorio: hipótesis de una sola variable, su lectura y qué tan confiable es.
create table if not exists ctl_inc_tests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references ctl_clients(id) on delete cascade,
  hypothesis text not null, variable text, started_on date,
  status text not null default 'idea' check (status in ('idea','corriendo','leido','archivado')),
  result text, confidence text check (confidence in ('baja','media','alta')), decision text,
  created_by text, created_at timestamptz not null default now()
);

do $$ declare t text; begin
  foreach t in array array['ctl_inc_briefs','ctl_inc_requests','ctl_inc_files','ctl_inc_credits','ctl_inc_tests'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "solo admin" on %I', t);
    execute format('create policy "solo admin" on %I for all using (ctl_is_admin()) with check (ctl_is_admin())', t);
  end loop;
end $$;

-- Bucket privado para los archivos (1 GB gratis en Supabase). Se ven con enlaces firmados temporales.
insert into storage.buckets (id, name, public) values ('inc-files', 'inc-files', false) on conflict (id) do nothing;
drop policy if exists "inc-files admin" on storage.objects;
create policy "inc-files admin" on storage.objects for all
  using (bucket_id = 'inc-files' and ctl_is_admin()) with check (bucket_id = 'inc-files' and ctl_is_admin());

-- ===== v2: objetivos/KPIs y línea gráfica (3 opciones; se elige una antes de producir). Repetible. =====
alter table ctl_inc_briefs add column if not exists kpis text;
alter table ctl_inc_briefs add column if not exists linea_a text;
alter table ctl_inc_briefs add column if not exists linea_b text;
alter table ctl_inc_briefs add column if not exists linea_c text;
alter table ctl_inc_briefs add column if not exists linea_elegida text;
alter table ctl_inc_briefs drop constraint if exists ctl_inc_briefs_linea_elegida_check;
alter table ctl_inc_briefs add constraint ctl_inc_briefs_linea_elegida_check check (linea_elegida is null or linea_elegida in ('a','b','c'));
