'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  Wand2,
} from 'lucide-react';
import {
  AVAILABLE_MONTHS,
  EMPLOYEES,
  computeAverage,
  formatMonthLabel,
  formatTimestamp,
  getScoreTone,
} from '@/lib/roster';
import {
  Employee,
  Review,
  ReviewCoachResult,
  TeamPulseResult,
} from '@/types';
import { ScoreSelector } from './ScoreSelector';

interface ManagerDashboardProps {
  manager: Employee;
  reviews: Review[];
  aiConfigured: boolean;
  onSaveReview: (payload: {
    employee: Employee;
    reviewMonth: string;
    outputQuality: number;
    attendance: number;
    teamwork: number;
    comment: string;
  }) => Promise<void>;
}

export function ManagerDashboard({
  manager,
  reviews,
  aiConfigured,
  onSaveReview,
}: ManagerDashboardProps) {
  const [selectedMonth, setSelectedMonth] = useState<string>(AVAILABLE_MONTHS[0]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(EMPLOYEES[1].id);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'reviewed'>('all');

  const [outputQuality, setOutputQuality] = useState<number>(4);
  const [attendance, setAttendance] = useState<number>(4);
  const [teamwork, setTeamwork] = useState<number>(4);
  const [comment, setComment] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [coaching, setCoaching] = useState(false);
  const [coachResult, setCoachResult] = useState<ReviewCoachResult | null>(null);
  const [coachError, setCoachError] = useState<string>('');

  const [pulseLoading, setPulseLoading] = useState(false);
  const [pulseResult, setPulseResult] = useState<TeamPulseResult | null>(null);
  const [pulseError, setPulseError] = useState<string>('');

  const monthReviewsMap = useMemo(() => {
    const map = new Map<string, Review>();
    for (const r of reviews) {
      if (r.review_month === selectedMonth) {
        map.set(r.employee_id, r);
      }
    }
    return map;
  }, [reviews, selectedMonth]);

  const selectedEmployee = useMemo(
    () => EMPLOYEES.find((e) => e.id === selectedEmployeeId) ?? EMPLOYEES[0],
    [selectedEmployeeId]
  );

  const existingReview = monthReviewsMap.get(selectedEmployee.id);

  function selectEmployeeForReview(emp: Employee, month: string = selectedMonth) {
    setSelectedEmployeeId(emp.id);
    setSaveFeedback(null);
    setCoachResult(null);
    setCoachError('');

    const found = reviews.find(
      (r) => r.employee_id === emp.id && r.review_month === month
    );
    if (found) {
      setOutputQuality(found.output_quality);
      setAttendance(found.attendance);
      setTeamwork(found.teamwork);
      setComment(found.comment);
    } else {
      setOutputQuality(4);
      setAttendance(4);
      setTeamwork(4);
      setComment('');
    }
  }

  function handleMonthChange(nextMonth: string) {
    setSelectedMonth(nextMonth);
    setPulseResult(null);
    selectEmployeeForReview(selectedEmployee, nextMonth);
  }

  const filteredEmployees = useMemo(() => {
    return EMPLOYEES.filter((emp) => {
      const matchesSearch =
        emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.title.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      const hasReview = monthReviewsMap.has(emp.id);
      if (statusFilter === 'pending') return !hasReview;
      if (statusFilter === 'reviewed') return hasReview;
      return true;
    });
  }, [searchQuery, statusFilter, monthReviewsMap]);

  const monthStats = useMemo(() => {
    const monthList = Array.from(monthReviewsMap.values());
    const completed = monthList.length;
    const pending = EMPLOYEES.length - completed;
    const avg =
      completed > 0
        ? (
            monthList.reduce(
              (acc, r) =>
                acc + computeAverage(r.output_quality, r.attendance, r.teamwork),
              0
            ) / completed
          ).toFixed(2)
        : '—';
    const lowScoreCount = monthList.filter(
      (r) => computeAverage(r.output_quality, r.attendance, r.teamwork) < 3.2
    ).length;
    return { completed, pending, avg, lowScoreCount };
  }, [monthReviewsMap]);

  const employeeHistory = useMemo(
    () =>
      reviews
        .filter((r) => r.employee_id === selectedEmployee.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, selectedEmployee.id]
  );

  async function handleRunCoach() {
    setCoaching(true);
    setCoachError('');
    setCoachResult(null);
    try {
      const res = await fetch('/api/ai/coach-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeName: selectedEmployee.name,
          employeeTitle: selectedEmployee.title,
          reviewMonth: selectedMonth,
          outputQuality,
          attendance,
          teamwork,
          draftComment: comment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI Review Coach request failed.');
      }
      setCoachResult(data as ReviewCoachResult);
    } catch (err) {
      setCoachError(err instanceof Error ? err.message : 'Unable to reach AI Review Coach.');
    } finally {
      setCoaching(false);
    }
  }

  async function handleRunTeamPulse() {
    setPulseLoading(true);
    setPulseError('');
    try {
      const relevantReviews = reviews.filter(
        (r) => r.review_month === selectedMonth || r.review_month === AVAILABLE_MONTHS[1]
      );
      const res = await fetch('/api/ai/team-pulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewMonth: selectedMonth,
          reviews: relevantReviews.slice(0, 30),
          pendingCount: monthStats.pending,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Team Pulse request failed.');
      }
      setPulseResult(data as TeamPulseResult);
    } catch (err) {
      setPulseError(err instanceof Error ? err.message : 'Unable to generate Team Pulse.');
    } finally {
      setPulseLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) {
      setSaveFeedback({
        type: 'error',
        message: 'Please write a short comment before submitting this review.',
      });
      return;
    }

    setSaving(true);
    setSaveFeedback(null);
    try {
      await onSaveReview({
        employee: selectedEmployee,
        reviewMonth: selectedMonth,
        outputQuality,
        attendance,
        teamwork,
        comment: comment.trim(),
      });
      setSaveFeedback({
        type: 'success',
        message: `Saved ${formatMonthLabel(selectedMonth)} check-in for ${selectedEmployee.name}.`,
      });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to save review to Supabase.',
      });
    } finally {
      setSaving(false);
    }
  }

  const currentDraftAvg = computeAverage(outputQuality, attendance, teamwork);

  return (
    <div className="space-y-6">
      {/* Top KPI bar + Month picker */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Manager Check-in Console
          </h1>
          <p className="text-sm text-slate-500">
            Signed in as <span className="font-medium text-slate-700">{manager.name}</span> ·{' '}
            {EMPLOYEES.length} team members
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="month-select" className="text-xs font-semibold uppercase text-slate-500">
            Cycle Month
          </label>
          <select
            id="month-select"
            value={selectedMonth}
            onChange={(e) => handleMonthChange(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {AVAILABLE_MONTHS.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleRunTeamPulse}
            disabled={pulseLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer"
          >
            {pulseLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4 text-indigo-300" />
            )}
            AI Team Pulse
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Completed ({formatMonthLabel(selectedMonth)})</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {monthStats.completed} <span className="text-sm font-normal text-slate-400">/ 20</span>
          </p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Pending Check-ins</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{monthStats.pending}</p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Team Avg Score</span>
            <TrendingUp className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{monthStats.avg}</p>
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Needs 1-on-1 Attention</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{monthStats.lowScoreCount}</p>
        </div>
      </div>

      {/* AI Team Pulse Output */}
      {(pulseResult || pulseError) && (
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50/80 to-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm font-bold text-slate-900">
                {pulseResult ? pulseResult.pulse_headline : 'AI Team Pulse'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setPulseResult(null);
                setPulseError('');
              }}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Dismiss
            </button>
          </div>

          {pulseError ? (
            <p className="text-sm text-rose-600">{pulseError}</p>
          ) : (
            pulseResult && (
              <>
                <p className="text-sm text-slate-700">{pulseResult.team_summary}</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                    Strongest: {pulseResult.strongest_dimension}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-medium">
                    Watch Dimension: {pulseResult.attention_dimension}
                  </span>
                </div>
                {pulseResult.priority_checkins.length > 0 && (
                  <div className="grid md:grid-cols-3 gap-3 pt-1">
                    {pulseResult.priority_checkins.map((item) => (
                      <div
                        key={item.employee_name}
                        className="rounded-xl bg-white border border-slate-200 p-3 text-xs space-y-1"
                      >
                        <p className="font-semibold text-slate-900">{item.employee_name}</p>
                        <p className="text-slate-600">{item.reason}</p>
                        <p className="text-indigo-700 font-medium pt-1">
                          1-on-1 prompt: &ldquo;{item.talking_point}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )
          )}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left: 20-Employee Roster */}
        <div className="lg:col-span-5 min-w-0 rounded-2xl bg-white border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-slate-500" />
                <h2 className="text-sm font-semibold text-slate-900">
                  Team Roster ({filteredEmployees.length})
                </h2>
              </div>
              <div className="flex rounded-lg border border-slate-200 p-0.5 text-xs">
                {(['all', 'pending', 'reviewed'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2.5 py-1 rounded-md capitalize font-medium cursor-pointer ${
                      statusFilter === tab
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, role, or department..."
                className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[620px] overflow-y-auto">
            {filteredEmployees.map((emp) => {
              const rev = monthReviewsMap.get(emp.id);
              const isSelected = emp.id === selectedEmployee.id;
              const avg = rev
                ? computeAverage(rev.output_quality, rev.attendance, rev.teamwork)
                : null;
              return (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => selectEmployeeForReview(emp)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition cursor-pointer ${
                    isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {emp.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {emp.department} · {emp.title}
                    </p>
                  </div>

                  {rev && avg !== null ? (
                    <span
                      className={`shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full border ${
                        getScoreTone(avg).badge
                      }`}
                    >
                      {avg} / 5
                    </span>
                  ) : (
                    <span className="shrink-0 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      Pending
                    </span>
                  )}
                </button>
              );
            })}
            {filteredEmployees.length === 0 && (
              <p className="p-6 text-center text-sm text-slate-500">
                No team members match this filter.
              </p>
            )}
          </div>
        </div>

        {/* Right: Review Form + AI Review Coach */}
        <div className="lg:col-span-7 min-w-0 space-y-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    {selectedEmployee.name}
                  </h2>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                    {selectedEmployee.department}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedEmployee.title} · Reviewing for{' '}
                  <strong className="text-slate-700">
                    {formatMonthLabel(selectedMonth)}
                  </strong>
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
                  Composite Score
                </p>
                <p className={`text-xl font-bold ${getScoreTone(currentDraftAvg).text}`}>
                  {currentDraftAvg} / 5
                </p>
              </div>
            </div>

            {existingReview && (
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs text-emerald-800 flex items-center justify-between">
                <span>
                  Review already submitted on {formatTimestamp(existingReview.created_at)}.
                  Submitting again will update this month&apos;s entry.
                </span>
              </div>
            )}

            <div className="space-y-3">
              <ScoreSelector
                label="Output Quality"
                description="Accuracy, completeness, craft, and reliability of deliverables."
                value={outputQuality}
                onChange={setOutputQuality}
              />
              <ScoreSelector
                label="Attendance"
                description="Punctuality, reliability for standups/shifts, and proactive leave updates."
                value={attendance}
                onChange={setAttendance}
              />
              <ScoreSelector
                label="Teamwork"
                description="Collaboration, responsiveness, peer support, and feedback openness."
                value={teamwork}
                onChange={setTeamwork}
              />
            </div>

            {/* Written Comment + AI Coach */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="review-comment"
                  className="text-sm font-semibold text-slate-900"
                >
                  Manager Written Feedback
                </label>
                <button
                  type="button"
                  onClick={handleRunCoach}
                  disabled={coaching}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-60 transition cursor-pointer"
                >
                  {coaching ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" />
                  )}
                  AI Polish & Alignment Check
                </button>
              </div>

              <textarea
                id="review-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write observations or rough bullet points (e.g., 'shipped auth PR cleanly, missed 2 standups without notice, helped QA debug')..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {!aiConfigured && (
                <p className="text-xs text-slate-400">
                  Tip: Add GEMINI_API_KEY in .env.local to activate AI Polish & Score-Alignment
                  audits.
                </p>
              )}
            </div>

            {/* AI Review Coach Result */}
            {coachError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700">
                {coachError}
              </div>
            )}

            {coachResult && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-900">
                      AI Review Coach
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                      coachResult.alignment_status === 'aligned'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : coachResult.alignment_status === 'mild_mismatch'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {coachResult.alignment_status === 'aligned'
                      ? 'Scores & Comment Aligned'
                      : coachResult.alignment_status === 'mild_mismatch'
                      ? 'Needs Specificity'
                      : 'Score-Comment Mismatch'}
                  </span>
                </div>

                <p className="text-xs text-slate-700">{coachResult.alignment_note}</p>

                <div className="rounded-lg bg-white border border-indigo-100 p-3 space-y-2">
                  <p className="text-xs font-semibold text-slate-500 uppercase">
                    Suggested Polished Feedback
                  </p>
                  <p className="text-sm text-slate-800 leading-relaxed">
                    {coachResult.polished_comment}
                  </p>
                  <p className="text-xs text-indigo-700 font-medium">
                    Next-month focus: {coachResult.suggested_focus}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setComment(
                        `${coachResult.polished_comment}\n\nNext-month focus: ${coachResult.suggested_focus}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
                  >
                    Use Polished Comment
                  </button>
                </div>
              </div>
            )}

            {saveFeedback && (
              <div
                className={`rounded-xl px-4 py-3 text-sm border ${
                  saveFeedback.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {saveFeedback.message}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {existingReview ? 'Update Monthly Review' : 'Submit Monthly Review'}
              </button>
            </div>
          </form>

          {/* Compact History Preview for Selected Employee */}
          {employeeHistory.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Recent History · {selectedEmployee.name}
              </h3>
              <div className="space-y-2.5">
                {employeeHistory.slice(0, 3).map((item) => {
                  const avg = computeAverage(
                    item.output_quality,
                    item.attendance,
                    item.teamwork
                  );
                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-800">
                          {formatMonthLabel(item.review_month)}
                        </span>
                        <span className={`font-semibold ${getScoreTone(avg).text}`}>
                          Avg {avg}/5 (Q:{item.output_quality} · A:{item.attendance} · T:
                          {item.teamwork})
                        </span>
                      </div>
                      <p className="text-slate-600 leading-relaxed">{item.comment}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
