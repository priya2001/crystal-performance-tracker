'use client';

import { useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  Loader2,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  computeAverage,
  formatMonthLabel,
  formatTimestamp,
  getScoreTone,
} from '@/lib/roster';
import { Employee, GrowthPlanResult, Review } from '@/types';

interface EmployeeDashboardProps {
  employee: Employee;
  reviews: Review[];
  aiConfigured: boolean;
}

export function EmployeeDashboard({
  employee,
  reviews,
  aiConfigured,
}: EmployeeDashboardProps) {
  const [growthLoading, setGrowthLoading] = useState(false);
  const [growthPlan, setGrowthPlan] = useState<GrowthPlanResult | null>(null);
  const [growthError, setGrowthError] = useState<string>('');

  const personalReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.employee_id === employee.id)
        .sort((a, b) => b.review_month.localeCompare(a.review_month)),
    [reviews, employee.id]
  );

  const stats = useMemo(() => {
    if (personalReviews.length === 0) {
      return null;
    }
    const latest = personalReviews[0];
    const latestAvg = computeAverage(
      latest.output_quality,
      latest.attendance,
      latest.teamwork
    );
    const overallAvg = Number(
      (
        personalReviews.reduce(
          (sum, r) =>
            sum + computeAverage(r.output_quality, r.attendance, r.teamwork),
          0
        ) / personalReviews.length
      ).toFixed(2)
    );

    let delta: number | null = null;
    if (personalReviews.length >= 2) {
      const prev = personalReviews[1];
      const prevAvg = computeAverage(
        prev.output_quality,
        prev.attendance,
        prev.teamwork
      );
      delta = Number((latestAvg - prevAvg).toFixed(2));
    }

    const avgQuality =
      personalReviews.reduce((s, r) => s + r.output_quality, 0) /
      personalReviews.length;
    const avgAttendance =
      personalReviews.reduce((s, r) => s + r.attendance, 0) /
      personalReviews.length;
    const avgTeamwork =
      personalReviews.reduce((s, r) => s + r.teamwork, 0) /
      personalReviews.length;

    const dims = [
      { name: 'Output Quality', score: avgQuality },
      { name: 'Attendance', score: avgAttendance },
      { name: 'Teamwork', score: avgTeamwork },
    ].sort((a, b) => b.score - a.score);

    return {
      latest,
      latestAvg,
      overallAvg,
      delta,
      bestDimension: dims[0],
    };
  }, [personalReviews]);

  const chronologicalForChart = useMemo(
    () => [...personalReviews].reverse(),
    [personalReviews]
  );

  async function handleGenerateGrowthPlan() {
    setGrowthLoading(true);
    setGrowthError('');
    try {
      const res = await fetch('/api/ai/growth-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeName: employee.name,
          employeeTitle: employee.title,
          reviews: personalReviews,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate AI growth plan.');
      }
      setGrowthPlan(data as GrowthPlanResult);
    } catch (err) {
      setGrowthError(
        err instanceof Error ? err.message : 'Unable to reach AI Growth Coach.'
      );
    } finally {
      setGrowthLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            My Performance Timeline
          </h1>
          <p className="text-sm text-slate-500">
            {employee.name} · {employee.title} ({employee.department})
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateGrowthPlan}
          disabled={growthLoading || personalReviews.length === 0}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition cursor-pointer self-start"
        >
          {growthLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          Generate AI 30-Day Growth Plan
        </button>
      </div>

      {/* KPI Row */}
      {stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">Latest Check-in</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900">
                {stats.latestAvg}
              </span>
              <span className="text-xs text-slate-400">/ 5.0</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {formatMonthLabel(stats.latest.review_month)}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">Month-over-Month</p>
            <div className="mt-2 flex items-center gap-1.5">
              {stats.delta === null ? (
                <span className="text-2xl font-bold text-slate-400">—</span>
              ) : stats.delta >= 0 ? (
                <>
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  <span className="text-2xl font-bold text-emerald-700">
                    +{stats.delta}
                  </span>
                </>
              ) : (
                <>
                  <TrendingDown className="w-5 h-5 text-amber-600" />
                  <span className="text-2xl font-bold text-amber-700">
                    {stats.delta}
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">vs prior reviewed month</p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-medium text-slate-500">All-Time Average</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {stats.overallAvg}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {personalReviews.length}{' '}
              {personalReviews.length === 1 ? 'review' : 'reviews'}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Top Strength</span>
              <Award className="w-4 h-4 text-indigo-500" />
            </div>
            <p className="mt-2 text-lg font-bold text-slate-900">
              {stats.bestDimension.name}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Avg {stats.bestDimension.score.toFixed(1)} / 5.0
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2">
          <p className="text-base font-semibold text-slate-900">
            No monthly reviews recorded yet
          </p>
          <p className="text-sm text-slate-500">
            Once your manager submits a monthly check-in, your scores, comments, and AI
            growth plan will appear here.
          </p>
        </div>
      )}

      {/* AI Growth Plan Card */}
      {(growthPlan || growthError) && (
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 via-white to-emerald-50/40 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                {growthPlan ? growthPlan.trajectory_headline : 'AI Growth Coach'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setGrowthPlan(null);
                setGrowthError('');
              }}
              className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Dismiss
            </button>
          </div>

          {growthError ? (
            <p className="text-sm text-rose-600">{growthError}</p>
          ) : (
            growthPlan && (
              <>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {growthPlan.summary}
                </p>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      Observed Strengths
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                      {growthPlan.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                      Primary Watch Area
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {growthPlan.watch_area}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5" />
                    30-Day Concrete Action Steps
                  </p>
                  <div className="grid md:grid-cols-3 gap-3">
                    {growthPlan.action_steps.map((step, idx) => (
                      <div
                        key={step.title}
                        className="rounded-xl bg-white border border-indigo-100 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-indigo-600">
                            Step {idx + 1}
                          </span>
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                            {step.target_dimension}
                          </span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900">
                          {step.title}
                        </p>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {step.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )
          )}
        </div>
      )}

      {!aiConfigured && personalReviews.length > 0 && (
        <p className="text-xs text-slate-400">
          Add GEMINI_API_KEY to .env.local to unlock the AI 30-Day Growth Plan.
        </p>
      )}

      {/* Monthly Score Trajectory Strip */}
      {chronologicalForChart.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Dimension Score Breakdown Over Time
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {chronologicalForChart.map((rev) => {
              const avg = computeAverage(
                rev.output_quality,
                rev.attendance,
                rev.teamwork
              );
              return (
                <div
                  key={rev.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">
                      {formatMonthLabel(rev.review_month)}
                    </span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                        getScoreTone(avg).badge
                      }`}
                    >
                      {avg}
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      { label: 'Quality', val: rev.output_quality },
                      { label: 'Attendance', val: rev.attendance },
                      { label: 'Teamwork', val: rev.teamwork },
                    ].map((dim) => (
                      <div key={dim.label} className="flex items-center gap-2">
                        <span className="w-16 text-slate-500">{dim.label}</span>
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              getScoreTone(dim.val).bar
                            }`}
                            style={{ width: `${(dim.val / 5) * 100}%` }}
                          />
                        </div>
                        <span className="w-4 text-right font-semibold text-slate-700">
                          {dim.val}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Chronological Timeline View */}
      {personalReviews.length > 0 && (
        <div className="rounded-2xl bg-white border border-slate-200 p-6">
          <h2 className="text-base font-bold text-slate-900 mb-6">
            Monthly Check-in Timeline
          </h2>

          <div className="relative pl-6 border-l-2 border-indigo-100 space-y-7">
            {personalReviews.map((rev) => {
              const avg = computeAverage(
                rev.output_quality,
                rev.attendance,
                rev.teamwork
              );
              const tone = getScoreTone(avg);

              return (
                <div key={rev.id} className="relative">
                  <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-indigo-600 ring-4 ring-white" />

                  <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                          <Calendar className="w-4 h-4 text-indigo-600" />
                          {formatMonthLabel(rev.review_month)}
                        </span>
                        <span className="text-xs text-slate-400">
                          Reviewed by {rev.manager_name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full border ${tone.badge}`}
                        >
                          Overall {avg} / 5
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatTimestamp(rev.created_at)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
                        <p className="text-[11px] text-slate-500">Output Quality</p>
                        <p className="text-sm font-bold text-slate-900">
                          {rev.output_quality} / 5
                        </p>
                      </div>
                      <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
                        <p className="text-[11px] text-slate-500">Attendance</p>
                        <p className="text-sm font-bold text-slate-900">
                          {rev.attendance} / 5
                        </p>
                      </div>
                      <div className="rounded-lg bg-white border border-slate-200 px-3 py-2">
                        <p className="text-[11px] text-slate-500">Teamwork</p>
                        <p className="text-sm font-bold text-slate-900">
                          {rev.teamwork} / 5
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {rev.comment}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
