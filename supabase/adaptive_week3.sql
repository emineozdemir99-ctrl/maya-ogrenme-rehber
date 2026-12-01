-- Apply only to a test database before production rollout.
create table if not exists public.maya_adaptive_events (
  id bigint generated always as identity primary key,
  student_id text not null,
  conversation_id text not null,
  assistant_message_id text not null unique,
  experimental_week integer not null check (experimental_week between 3 and 10),
  student_response text not null,
  assistant_reply text not null,
  evaluated_problem text,
  next_problem text,
  verdict text not null check (verdict in ('correct','incorrect','partial','not_attempt')),
  support_level integer not null check (support_level between 0 and 3),
  created_at timestamptz not null default now()
);
alter table public.maya_adaptive_events enable row level security;
revoke all on public.maya_adaptive_events from anon, authenticated;
grant select, insert on public.maya_adaptive_events to service_role;
grant usage, select on sequence public.maya_adaptive_events_id_seq to service_role;
create index if not exists maya_adaptive_events_student_week_idx
on public.maya_adaptive_events(student_id, experimental_week, created_at);
-- Verdict and support level are AI estimates, not independently validated scores.
