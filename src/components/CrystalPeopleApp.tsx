'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Database,
  LogOut,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { HARDCODED_USERS } from '@/lib/roster';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { Employee, Review } from '@/types';
import { EmployeeDashboard } from './EmployeeDashboard';
import { LoginView } from './LoginView';
import { ManagerDashboard } from './ManagerDashboard';

const STORAGE_KEY = 'crystal_people_user_id';

export function CrystalPeopleApp() {
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [dbError, setDbError] = useState<string>('');

  const [supabaseReady, setSupabaseReady] = useState<boolean>(isSupabaseConfigured());
  const [aiReady, setAiReady] = useState<boolean>(false);

  const loadReviews = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setSupabaseReady(false);
      return;
    }
    setSupabaseReady(true);
    setLoadingReviews(true);
    setDbError('');
    try {
      const supabase = getSupabaseClient();
      const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('review_month', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews((data ?? []) as Review[]);
    } catch (err) {
      setDbError(
        err instanceof Error
          ? err.message
          : 'Failed to load reviews from Supabase. Make sure supabase/schema.sql has been executed.'
      );
    } finally {
      setLoadingReviews(false);
    }
  }, []);

  useEffect(() => {
    const savedId = window.localStorage.getItem(STORAGE_KEY);
    if (savedId) {
      const match = HARDCODED_USERS.find((u) => u.id === savedId);
      if (match) setCurrentUser(match);
    }
    setHydrated(true);

    fetch('/api/health')
      .then((res) => res.json())
      .then((health) => {
        setSupabaseReady(Boolean(health.supabaseConfigured));
        setAiReady(Boolean(health.aiConfigured));
      })
      .catch(() => {});

    void loadReviews();
  }, [loadReviews]);

  function handleLogin(user: Employee) {
    setCurrentUser(user);
    window.localStorage.setItem(STORAGE_KEY, user.id);
    if (isSupabaseConfigured()) {
      void loadReviews();
    }
  }

  function handleLogout() {
    setCurrentUser(null);
    window.localStorage.removeItem(STORAGE_KEY);
  }

  async function handleSaveReview(payload: {
    employee: Employee;
    reviewMonth: string;
    outputQuality: number;
    attendance: number;
    teamwork: number;
    comment: string;
  }) {
    if (!currentUser || currentUser.role !== 'manager') {
      throw new Error('Only managers can submit performance reviews.');
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('reviews')
      .upsert(
        {
          employee_id: payload.employee.id,
          employee_name: payload.employee.name,
          manager_id: currentUser.id,
          manager_name: currentUser.name,
          review_month: payload.reviewMonth,
          output_quality: payload.outputQuality,
          attendance: payload.attendance,
          teamwork: payload.teamwork,
          comment: payload.comment,
          created_at: new Date().toISOString(),
        },
        { onConflict: 'employee_id,review_month' }
      )
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    const saved = data as Review;
    setReviews((prev) => {
      const filtered = prev.filter(
        (r) =>
          !(
            r.employee_id === saved.employee_id &&
            r.review_month === saved.review_month
          )
      );
      return [saved, ...filtered].sort((a, b) =>
        b.review_month.localeCompare(a.review_month)
      );
    });
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading Crystal People (Lite)...
      </div>
    );
  }

  if (!currentUser) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-sm">
              CP
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 leading-tight">
                Crystal People <span className="text-indigo-600 font-medium">(Lite)</span>
              </p>
              <p className="text-[11px] text-slate-500">
                Monthly Performance Check-Ins
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
                supabaseReady
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              <Database className="w-3 h-3" />
              {supabaseReady ? 'Supabase Connected' : 'Supabase Setup Needed'}
            </span>

            <span
              className={`hidden md:inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${
                aiReady
                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              {aiReady ? 'Gemini AI Ready' : 'AI Key Needed'}
            </span>

            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 capitalize">
              {currentUser.role}
            </span>

            <button
              type="button"
              onClick={() => void loadReviews()}
              disabled={loadingReviews || !supabaseReady}
              title="Refresh reviews from Supabase"
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 disabled:opacity-40 transition cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loadingReviews ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Switch User
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {!supabaseReady && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-900">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Supabase environment variables not configured yet</p>
              <p className="text-xs text-amber-800 mt-1">
                Copy <code>.env.example</code> to <code>.env.local</code>, add your{' '}
                <code>NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and <code>GEMINI_API_KEY</code>,
                then run <code>supabase/schema.sql</code> in the Supabase SQL Editor.
              </p>
            </div>
          </div>
        )}

        {dbError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3 text-sm text-rose-800">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Supabase Query Error</p>
              <p className="text-xs mt-1">{dbError}</p>
            </div>
          </div>
        )}

        {currentUser.role === 'manager' ? (
          <ManagerDashboard
            manager={currentUser}
            reviews={reviews}
            aiConfigured={aiReady}
            onSaveReview={handleSaveReview}
          />
        ) : (
          <EmployeeDashboard
            employee={currentUser}
            reviews={reviews}
            aiConfigured={aiReady}
          />
        )}
      </main>
    </div>
  );
}
