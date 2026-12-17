# Crystal People (Lite) — One-Page Technical Document

## 1. Architecture Overview

Crystal People (Lite) uses a **Next.js App Router** full-stack architecture deployed as a single web application:
- **Client UI (`src/components/*`)**: Role-scoped Manager Console and Employee Timeline Dashboard communicating directly with Supabase for structured CRUD reads/writes (`employees` & `reviews`) and calling internal `/api/ai/*` endpoints for LLM workflows.
- **Server API Routes (`src/app/api/ai/*`)**: Next.js route handlers keep `GEMINI_API_KEY` strictly server-side, validate payloads, and enforce structured JSON responses from the Gemini API.
- **Database (`supabase/schema.sql`)**: PostgreSQL hosted on Supabase stores the team directory and monthly reviews.

```
[Browser UI (Manager / Employee)]
   ├── Direct Supabase Client ──► PostgreSQL (`employees`, `reviews`)
   └── /api/ai/* Route Handlers ──► Google Gemini (`gemini-4-hydrogen`, JSON schema)
```

## 2. Database Schema

- **`employees`**: `id` (PK), `name`, `email` (unique), `role` (`manager` | `employee`), `department`, `title`, `created_at`. Seeded with 2 managers and 20 employees.
- **`reviews`**: One row per employee per month (`unique (employee_id, review_month)`):
  - `id` (uuid PK), `employee_id` (FK), `employee_name`, `manager_id`, `manager_name`
  - `review_month` (`YYYY-MM`), `output_quality` (1–5), `attendance` (1–5), `teamwork` (1–5)
  - `average_score` (PostgreSQL generated stored column)
  - `comment` (text), `created_at` (timestamptz)

## 3. Meaningful AI Integration Design

Instead of decorative text generation, Gemini (`gemini-4-hydrogen` via `@google/genai` `interactions.create`) is embedded at three concrete decision points using strict JSON schemas (`response_format`):

1. **AI Review Coach & Score-Comment Alignment (`/api/ai/coach-review`)**:
   - Audits whether numerical scores (1–5) match the tone and specificity of the manager's draft comment (`aligned`, `mild_mismatch`, or `mismatch`).
   - Rewrites rough bullet points into clear, Situation-Behavior-Impact feedback while explicitly prohibiting hallucinated metrics or events.
2. **AI Team Pulse (`/api/ai/team-pulse`)**:
   - Aggregates current-cycle reviews across the 20-person team to surface strongest/weakest dimensions and up to 3 priority 1-on-1 check-in prompts.
3. **AI 30-Day Growth Plan (`/api/ai/growth-plan`)**:
   - Reads an employee's chronological review history to summarize trajectory, highlight strengths/watch areas, and generate 3 targeted next-month action steps.

## 4. Key Tradeoffs & Security Notes

- **Hardcoded Roster Login vs. Full Auth**: Per assignment scope, login maps to a deterministic 22-person roster (`src/lib/roster.ts`) persisted in `localStorage` so evaluators can switch between Manager and Employee views in one click.
- **API Key Protection**: AI calls run exclusively inside Next.js server routes (`GEMINI_API_KEY` never reaches the client bundle).
- **RLS Policies**: Prototype policies allow public select/insert/update on `reviews` to match the frictionless demo login; production would pair Supabase Auth JWT claims (`auth.uid()`) with manager-only write policies.
