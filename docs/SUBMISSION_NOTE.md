# Short Note — AI Design Rationale & Future Improvements

## Why did I use AI the way I did?

Performance check-ins usually fail for two practical human reasons:
1. **Managers rush reviews**: Under time pressure across 20 direct reports, managers often give mismatched numbers and generic comments (e.g., scoring Attendance `2/5` while writing *"Doing well overall!"*), leaving employees confused about what actually needs to change.
2. **Employees struggle to connect monthly snapshots into action**: Reading three separate monthly comments doesn't automatically translate into concrete habits for next month.

Rather than adding a generic "Summarize" widget, I placed Gemini at those exact friction points:
- **Manager side (`AI Review Coach & Team Pulse`)**: Checks whether numerical ratings actually match the written feedback, expands brief manager bullet points into constructive, specific feedback without inventing facts, and surfaces which employees need supportive 1-on-1s across the 20-person team.
- **Employee side (`AI 30-Day Growth Plan`)**: Connects multi-month score trajectories and comments into 3 concrete, dimension-targeted action steps.

## What would I improve with more time?

1. **Real Authentication & Strict RLS**: Replace the demo roster switcher with Supabase Auth (magic links / Google SSO) and enforce Row Level Security so employees can only read their own reviews and managers can only write reviews for their direct reports.
2. **Persist & Track AI Action Items**: Save generated 30-day action steps in Supabase (`action_items` table) so employees can check them off and managers can review progress in next month's check-in.
3. **Automated Reminders & Export**: Add Slack/email nudges for pending monthly check-ins and one-click CSV/PDF export for HR cycles.
4. **Automated Tests**: Add Playwright E2E coverage for the review submission -> timeline verification flow and unit tests for AI schema validation and fallback handling.
