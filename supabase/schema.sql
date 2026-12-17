-- Crystal People (Lite) — Supabase Database Schema & Seed Data
-- Run this entire script in your Supabase Dashboard -> SQL Editor

-- 1. Enable UUID extension
create extension if not exists "pgcrypto";

-- 2. Employees & Managers Directory (20 employees + 2 managers)
create table if not exists public.employees (
  id text primary key,
  name text not null,
  email text not null unique,
  role text not null check (role in ('manager', 'employee')),
  department text not null,
  title text not null,
  created_at timestamptz not null default now()
);

-- 3. Monthly Performance Reviews (one row per employee per month)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null references public.employees(id) on delete cascade,
  employee_name text not null,
  manager_id text not null,
  manager_name text not null,
  review_month text not null, -- Format: YYYY-MM (e.g. '2026-12')
  output_quality integer not null check (output_quality between 1 and 5),
  attendance integer not null check (attendance between 1 and 5),
  teamwork integer not null check (teamwork between 1 and 5),
  average_score numeric(3, 2) generated always as (
    round((output_quality + attendance + teamwork)::numeric / 3.0, 2)
  ) stored,
  comment text not null,
  created_at timestamptz not null default now(),
  unique (employee_id, review_month)
);

-- Index for fast timeline & monthly queries
create index if not exists idx_reviews_employee_month
  on public.reviews (employee_id, review_month desc);

create index if not exists idx_reviews_month
  on public.reviews (review_month desc);

-- 4. Row Level Security (Prototype-friendly open policies since login uses hardcoded demo roster)
alter table public.employees enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "Allow public read employees" on public.employees;
create policy "Allow public read employees"
  on public.employees for select
  using (true);

drop policy if exists "Allow public read reviews" on public.reviews;
create policy "Allow public read reviews"
  on public.reviews for select
  using (true);

drop policy if exists "Allow public insert reviews" on public.reviews;
create policy "Allow public insert reviews"
  on public.reviews for insert
  with check (true);

drop policy if exists "Allow public update reviews" on public.reviews;
create policy "Allow public update reviews"
  on public.reviews for update
  using (true)
  with check (true);

-- 5. Seed Roster: 2 Managers + 20 Employees
insert into public.employees (id, name, email, role, department, title) values
  ('mgr-01', 'Aarav Mehta', 'aarav.mehta@crystalgroup.in', 'manager', 'Leadership', 'Engineering & People Manager'),
  ('mgr-02', 'Meera Nair', 'meera.nair@crystalgroup.in', 'manager', 'Operations', 'Operations Lead'),
  ('emp-01', 'Ananya Verma', 'ananya.verma@crystalgroup.in', 'employee', 'Engineering', 'Frontend Engineer'),
  ('emp-02', 'Rohan Kulkarni', 'rohan.kulkarni@crystalgroup.in', 'employee', 'Engineering', 'Backend Engineer'),
  ('emp-03', 'Sneha Iyer', 'sneha.iyer@crystalgroup.in', 'employee', 'Product', 'Product Analyst'),
  ('emp-04', 'Vikram Joshi', 'vikram.joshi@crystalgroup.in', 'employee', 'Design', 'UI/UX Designer'),
  ('emp-05', 'Pooja Deshmukh', 'pooja.deshmukh@crystalgroup.in', 'employee', 'Engineering', 'QA Engineer'),
  ('emp-06', 'Kabir Malhotra', 'kabir.malhotra@crystalgroup.in', 'employee', 'Sales', 'Account Executive'),
  ('emp-07', 'Divya Menon', 'divya.menon@crystalgroup.in', 'employee', 'Operations', 'People Ops Associate'),
  ('emp-08', 'Aditya Rao', 'aditya.rao@crystalgroup.in', 'employee', 'Engineering', 'Full-Stack Developer'),
  ('emp-09', 'Neha Kapoor', 'neha.kapoor@crystalgroup.in', 'employee', 'Design', 'Visual Designer'),
  ('emp-10', 'Siddharth Jain', 'siddharth.jain@crystalgroup.in', 'employee', 'Engineering', 'DevOps Engineer'),
  ('emp-11', 'Riya Chatterjee', 'riya.chatterjee@crystalgroup.in', 'employee', 'Product', 'Associate PM'),
  ('emp-12', 'Karan Bhatia', 'karan.bhatia@crystalgroup.in', 'employee', 'Sales', 'Business Development Rep'),
  ('emp-13', 'Ishita Gupta', 'ishita.gupta@crystalgroup.in', 'employee', 'Operations', 'Customer Success Specialist'),
  ('emp-14', 'Manav Sengupta', 'manav.sengupta@crystalgroup.in', 'employee', 'Engineering', 'Mobile Developer'),
  ('emp-15', 'Tanvi Agarwal', 'tanvi.agarwal@crystalgroup.in', 'employee', 'Product', 'Data Analyst'),
  ('emp-16', 'Nikhil Tiwari', 'nikhil.tiwari@crystalgroup.in', 'employee', 'Operations', 'Support Specialist'),
  ('emp-17', 'Shruti Bansal', 'shruti.bansal@crystalgroup.in', 'employee', 'Design', 'UX Researcher'),
  ('emp-18', 'Arjun Reddy', 'arjun.reddy@crystalgroup.in', 'employee', 'Engineering', 'Backend Engineer'),
  ('emp-19', 'Kavya Krishnan', 'kavya.krishnan@crystalgroup.in', 'employee', 'Sales', 'Growth Specialist'),
  ('emp-20', 'Harshvardhan Singh', 'harsh.singh@crystalgroup.in', 'employee', 'Operations', 'Logistics Coordinator')
on conflict (id) do nothing;

-- 6. Seed Historical Reviews (Sep–Nov 2026 + partial Dec 2026 so Manager has pending reviews to complete)
insert into public.reviews (
  employee_id, employee_name, manager_id, manager_name, review_month,
  output_quality, attendance, teamwork, comment, created_at
) values
  -- Ananya Verma (emp-01) — steady upward trajectory
  ('emp-01', 'Ananya Verma', 'mgr-01', 'Aarav Mehta', '2026-09', 4, 4, 4, 'Delivered the onboarding redesign ahead of schedule with clean component structure. Actively helped QA reproduce edge-case bugs.', '2026-09-29T11:30:00Z'),
  ('emp-01', 'Ananya Verma', 'mgr-01', 'Aarav Mehta', '2026-10', 4, 5, 4, 'Very consistent attendance during the Q4 sprint crunch. Code reviews were thorough and constructive.', '2026-10-30T14:15:00Z'),
  ('emp-01', 'Ananya Verma', 'mgr-01', 'Aarav Mehta', '2026-11', 5, 5, 5, 'Led the dashboard accessibility overhaul and mentored two junior engineers during release week. Standout month.', '2026-11-28T16:40:00Z'),

  -- Rohan Kulkarni (emp-02) — strong output, attendance dipped slightly in Nov
  ('emp-02', 'Rohan Kulkarni', 'mgr-01', 'Aarav Mehta', '2026-09', 4, 4, 4, 'Solid API latency improvements on the reporting endpoint. Good async updates in Slack.', '2026-09-29T12:00:00Z'),
  ('emp-02', 'Rohan Kulkarni', 'mgr-01', 'Aarav Mehta', '2026-10', 5, 4, 4, 'Resolved two critical database lock issues quickly. Keep documenting runbooks for on-call handoffs.', '2026-10-30T15:00:00Z'),
  ('emp-02', 'Rohan Kulkarni', 'mgr-01', 'Aarav Mehta', '2026-11', 5, 2, 3, 'Technical output remained top-notch, but missed three morning standups without prior heads-up which delayed frontend unblocking.', '2026-11-29T10:20:00Z'),

  -- Sneha Iyer (emp-03)
  ('emp-03', 'Sneha Iyer', 'mgr-01', 'Aarav Mehta', '2026-09', 3, 5, 4, 'Reliable daily presence and good sprint metrics tracking. Funnel analysis needed one extra revision for edge cohorts.', '2026-09-28T17:10:00Z'),
  ('emp-03', 'Sneha Iyer', 'mgr-01', 'Aarav Mehta', '2026-10', 4, 5, 5, 'Big step up in SQL dashboard accuracy and cross-team collaboration with Sales on churn insights.', '2026-10-29T13:45:00Z'),
  ('emp-03', 'Sneha Iyer', 'mgr-01', 'Aarav Mehta', '2026-11', 4, 5, 5, 'Delivered executive KPI deck two days early. Great partner across Product and Ops.', '2026-11-28T18:05:00Z'),

  -- Vikram Joshi (emp-04) — teamwork friction to watch
  ('emp-04', 'Vikram Joshi', 'mgr-01', 'Aarav Mehta', '2026-09', 4, 4, 3, 'Clean Figma prototypes for mobile flows. Needs to incorporate engineering feasibility feedback earlier.', '2026-09-30T09:50:00Z'),
  ('emp-04', 'Vikram Joshi', 'mgr-01', 'Aarav Mehta', '2026-10', 4, 4, 2, 'Visual polish is strong, though design handoff notes were incomplete and feedback discussions felt defensive.', '2026-10-30T11:20:00Z'),
  ('emp-04', 'Vikram Joshi', 'mgr-01', 'Aarav Mehta', '2026-11', 4, 4, 3, 'Improved handoff specs using component tokens this month. Continue building proactive sync habits with frontend devs.', '2026-11-29T15:30:00Z'),

  -- Pooja Deshmukh (emp-05)
  ('emp-05', 'Pooja Deshmukh', 'mgr-01', 'Aarav Mehta', '2026-10', 5, 5, 4, 'Caught three payment regression bugs before production deploy. Test checklists are now used team-wide.', '2026-10-29T16:10:00Z'),
  ('emp-05', 'Pooja Deshmukh', 'mgr-01', 'Aarav Mehta', '2026-11', 5, 4, 5, 'Automated smoke suite reduced release sign-off time by 40%. Great collaboration with backend engineers.', '2026-11-28T14:25:00Z'),

  -- Kabir Malhotra (emp-06)
  ('emp-06', 'Kabir Malhotra', 'mgr-02', 'Meera Nair', '2026-10', 4, 4, 4, 'Closed 6 mid-market renewals and kept CRM notes updated on time.', '2026-10-31T10:00:00Z'),
  ('emp-06', 'Kabir Malhotra', 'mgr-02', 'Meera Nair', '2026-11', 3, 3, 4, 'Pipeline follow-ups slowed in mid-November; focus on tighter weekly cadence and pre-call prep.', '2026-11-30T11:40:00Z'),

  -- Divya Menon (emp-07)
  ('emp-07', 'Divya Menon', 'mgr-02', 'Meera Nair', '2026-10', 4, 5, 5, 'Smooth onboarding for 4 new hires and super responsive to employee queries.', '2026-10-30T12:15:00Z'),
  ('emp-07', 'Divya Menon', 'mgr-02', 'Meera Nair', '2026-11', 5, 5, 5, 'Streamlined monthly check-in reminders and organized the team offsite seamlessly.', '2026-11-29T17:00:00Z'),

  -- Aditya Rao (emp-08)
  ('emp-08', 'Aditya Rao', 'mgr-01', 'Aarav Mehta', '2026-11', 4, 4, 4, 'Shipped CSV export feature reliably and paired well with Design on table interactions.', '2026-11-29T13:10:00Z'),

  -- Neha Kapoor (emp-09)
  ('emp-09', 'Neha Kapoor', 'mgr-01', 'Aarav Mehta', '2026-11', 4, 5, 4, 'Brand refresh assets delivered on time with zero rework needed.', '2026-11-28T12:00:00Z'),

  -- Siddharth Jain (emp-10)
  ('emp-10', 'Siddharth Jain', 'mgr-01', 'Aarav Mehta', '2026-11', 5, 5, 4, 'Zero downtime during Supabase migration and improved CI build cache speeds.', '2026-11-30T09:30:00Z'),

  -- Partial Dec 2026 reviews (4 done, 16 pending for demo!)
  ('emp-01', 'Ananya Verma', 'mgr-01', 'Aarav Mehta', '2026-12', 5, 5, 5, 'Consistent excellence across release delivery, zero missed standups, and proactive code-review mentorship.', '2026-12-15T10:15:00Z'),
  ('emp-03', 'Sneha Iyer', 'mgr-01', 'Aarav Mehta', '2026-12', 4, 5, 5, 'Delivered year-end retention cohort deep dive ahead of review week; great cross-functional alignment.', '2026-12-15T11:45:00Z'),
  ('emp-05', 'Pooja Deshmukh', 'mgr-01', 'Aarav Mehta', '2026-12', 5, 5, 5, 'Flawless December release verification and clear bug reproduction steps for engineering.', '2026-12-16T09:30:00Z'),
  ('emp-07', 'Divya Menon', 'mgr-02', 'Meera Nair', '2026-12', 5, 5, 5, 'Kept Q4 compliance and team check-in completion above 95% with thoughtful communication.', '2026-12-16T14:20:00Z')
on conflict (employee_id, review_month) do nothing;
