-- DJOUMMA V1 core schema, aligned with Master Book 1.1.
create extension if not exists unaccent with schema extensions;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 160),
  email text not null unique,
  phone text not null,
  website text,
  rccm_nif text,
  status text not null default 'to_verify' check (status in ('to_verify','verified','blocked')),
  email_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  title text not null check (length(trim(title)) between 3 and 180),
  slug text not null unique,
  job_type text not null check (job_type in ('emploi','stage')),
  sector text not null,
  city text not null,
  contract_type text not null check (contract_type in ('CDI','CDD','Stage','Freelance')),
  description text not null,
  requirements text not null,
  benefits text,
  deadline date,
  salary_min integer,
  salary_max integer,
  salary_type text check (salary_type in ('net','brut')),
  is_stage_paid boolean,
  stage_stipend integer,
  stage_transport_covered boolean,
  stage_hiring_opportunity boolean,
  pack_type text not null default 'free' check (pack_type in ('free','boost','premium','recruitment')),
  status text not null default 'pending_email' check (status in ('pending_email','pending_moderation','published','rejected','expired','closed')),
  rejection_reason text,
  tracking_token_hash text not null unique check (length(tracking_token_hash)=64),
  published_at timestamptz,
  expires_at timestamptz,
  search_document tsvector,
  created_at timestamptz not null default now(),
  constraint jobs_salary_rules check (
    (job_type='emploi' and salary_min>0 and salary_max>=salary_min and salary_max<=2*salary_min and salary_type is not null)
    or (job_type='stage' and is_stage_paid is true and stage_stipend>0)
    or (job_type='stage' and is_stage_paid is false and stage_stipend is null and stage_transport_covered is not null and stage_hiring_opportunity is not null)
  )
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 2 and 160),
  phone text not null,
  is_whatsapp boolean not null default false,
  whatsapp_phone text,
  email text,
  candidate_city text,
  experience_level text,
  profile_summary text,
  message text,
  cv_file_path text not null,
  consent_given_at timestamptz not null,
  status text not null default 'received' check (status in ('received','viewed','shortlisted','rejected','withdrawn')),
  created_at timestamptz not null default now(),
  constraint applications_one_per_job_phone unique(job_id,phone)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  amount integer not null check (amount>0),
  provider text not null check (provider in ('flooz','mixx_by_yas')),
  transaction_reference text not null unique,
  status text not null default 'pending' check (status in ('pending','paid','cancelled','refunded')),
  confirmed_by uuid,
  confirmed_at timestamptz,
  refund_reason text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  actor_role text not null,
  action text not null,
  target_entity text not null,
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  ip_address inet,
  created_at timestamptz not null default now()
);

create or replace function public.djoumma_refresh_job_search_document() returns trigger
language plpgsql set search_path=public,extensions as $$
begin
  new.search_document := to_tsvector('simple', extensions.unaccent(concat_ws(' ',new.title,new.sector,new.city,new.description,new.requirements,new.benefits)));
  return new;
end $$;
drop trigger if exists jobs_search_document_update on public.jobs;
create trigger jobs_search_document_update before insert or update of title,sector,city,description,requirements,benefits on public.jobs for each row execute function public.djoumma_refresh_job_search_document();
create index if not exists jobs_search_document_gin on public.jobs using gin(search_document);
create index if not exists jobs_published_created_idx on public.jobs(status,published_at desc) where status='published';
create index if not exists applications_job_created_idx on public.applications(job_id,created_at desc);
create index if not exists payments_job_created_idx on public.payments(job_id,created_at desc);
create index if not exists audit_logs_target_idx on public.audit_logs(target_entity,target_id,created_at desc);

alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.payments enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists companies_public_verified_read on public.companies;
create policy companies_public_verified_read on public.companies for select to anon,authenticated using (status='verified');
drop policy if exists jobs_public_published_read on public.jobs;
create policy jobs_public_published_read on public.jobs for select to anon,authenticated using (status='published' and (expires_at is null or expires_at>now()));
-- No client-side write or CV policies are granted. Writes, moderation, audit and signed CV access
-- must pass through trusted server routes using the service-role key.
revoke all on public.companies,public.jobs,public.applications,public.payments,public.audit_logs from anon,authenticated;
grant select(id,name) on public.companies to anon,authenticated;
grant select(id,company_id,title,slug,job_type,sector,city,contract_type,description,requirements,benefits,deadline,salary_min,salary_max,salary_type,is_stage_paid,stage_stipend,stage_transport_covered,stage_hiring_opportunity,pack_type,status,published_at,expires_at,created_at) on public.jobs to anon,authenticated;
grant all on public.companies,public.jobs,public.applications,public.payments to service_role;
revoke update,delete on public.audit_logs from service_role;
grant select,insert on public.audit_logs to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('candidate-cvs','candidate-cvs',false,5242880,array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/jpeg','image/png'])
on conflict(id) do update set public=false,file_size_limit=5242880,allowed_mime_types=excluded.allowed_mime_types;
-- Intentionally no anon/authenticated storage.objects policy: only trusted server operations can access CVs.
