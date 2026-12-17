# Crystal People (Lite)

Lightweight monthly performance check-in prototype built for **Crystal Group** (20-person team) with **Next.js**, **Supabase**, and **Google Gemini API**.

## Features

- **Simple Role-Based Login**: Instant 1-click demo access for Manager & Employee views, plus a full dropdown/email login covering 2 managers and all 20 employees.
- **Manager Console**:
  - Track monthly review completion (`X / 20`), pending reviews, team average score, and low-score alerts.
  - Score employees (`1–5`) across **Output Quality**, **Attendance**, and **Teamwork**, write feedback, and persist one row per monthly review to Supabase.
  - **AI Review Coach & Alignment Check**: Flags score-comment mismatches (e.g., low rating with generic praise) and polishes rough manager notes into structured, constructive feedback without inventing facts.
  - **AI Team Pulse**: Summarizes monthly team trends and surfaces priority 1-on-1 check-in talking points.
- **Employee Dashboard**:
  - Personal KPI strip (latest score, month-over-month delta, all-time average, top strength) and dimension breakdown over time.
  - Chronological **Monthly Check-in Timeline** displaying scores, manager comments, and timestamps.
  - **AI 30-Day Growth Plan**: Analyzes multi-month review history to highlight observed strengths, watch areas, and 3 concrete action steps.

## Tech Stack

- **Frontend & API Routes**: Next.js 15 (App Router, TypeScript, Tailwind CSS)
- **Database**: Supabase (PostgreSQL)
- **Free AI API**: Google Gemini (`gemini-4-hydrogen` via `@google/genai` Interactions API with strict JSON schema output)

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Supabase**
   - Create a free project at [supabase.com](https://supabase.com).
   - Open **SQL Editor** and run the full script in [`supabase/schema.sql`](./supabase/schema.sql). This creates `employees` and `reviews` tables and seeds 20 employees plus realistic historical reviews.

3. **Configure Environment Variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` (from Supabase Project Settings → API)
   - `GEMINI_API_KEY` (free key from [Google AI Studio](https://aistudio.google.com/apikey))

4. **Run Locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
