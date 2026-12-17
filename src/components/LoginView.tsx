'use client';

import { useState } from 'react';
import { Briefcase, Sparkles, UserCheck, Users } from 'lucide-react';
import { EMPLOYEES, HARDCODED_USERS, MANAGERS } from '@/lib/roster';
import { Employee } from '@/types';

interface LoginViewProps {
  onLogin: (user: Employee) => void;
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [selectedId, setSelectedId] = useState<string>(MANAGERS[0].id);
  const [emailInput, setEmailInput] = useState<string>('');
  const [error, setError] = useState<string>('');

  function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = emailInput.trim().toLowerCase();
    const match = HARDCODED_USERS.find((u) => u.email.toLowerCase() === trimmed);
    if (!match) {
      setError('Email not found in Crystal Group roster. Try a quick demo button below.');
      return;
    }
    setError('');
    onLogin(match);
  }

  function handleDropdownLogin() {
    const user = HARDCODED_USERS.find((u) => u.id === selectedId);
    if (user) {
      setError('');
      onLogin(user);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl grid md:grid-cols-5 gap-6 bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Left brand panel */}
        <div className="md:col-span-2 bg-slate-900 text-white p-8 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-medium border border-indigo-400/30">
              <Sparkles className="w-3.5 h-3.5" />
              Crystal Group · Internal
            </div>
            <h1 className="mt-5 text-2xl font-bold tracking-tight">
              Crystal People <span className="text-indigo-400 font-medium">(Lite)</span>
            </h1>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              Monthly performance check-ins for a 20-person team — structured scoring, timeline
              feedback history, and Gemini AI coaching.
            </p>
          </div>

          <div className="mt-8 space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-5">
            <div className="flex items-start gap-2.5">
              <Briefcase className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Manager View:</strong> Score 1–5 across Output
                Quality, Attendance & Teamwork, check score-comment alignment with AI, and track
                20-member completion.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <UserCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Employee View:</strong> Explore chronological
                monthly review timeline and generate a personalized 30-day AI growth plan.
              </span>
            </div>
          </div>
        </div>

        {/* Right login panel */}
        <div className="md:col-span-3 min-w-0 p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Sign in to Workspace</h2>
            <p className="text-sm text-slate-500 mt-1">
              Use instant demo access or pick any team member from the Crystal Group directory.
            </p>
          </div>

          {/* 1-Click Demo Buttons */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Quick Demo Access
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onLogin(MANAGERS[0])}
                className="text-left p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100/70 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-700 uppercase">Manager</span>
                  <Briefcase className="w-4 h-4 text-indigo-600" />
                </div>
                <p className="mt-1 font-semibold text-slate-900 text-sm">{MANAGERS[0].name}</p>
                <p className="text-xs text-slate-500">{MANAGERS[0].title}</p>
              </button>

              <button
                type="button"
                onClick={() => onLogin(EMPLOYEES[1])}
                className="text-left p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 transition cursor-pointer"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-700 uppercase">Employee</span>
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <p className="mt-1 font-semibold text-slate-900 text-sm">{EMPLOYEES[1].name}</p>
                <p className="text-xs text-slate-500">
                  {EMPLOYEES[1].title} · 3 reviews
                </p>
              </button>
            </div>
          </div>

          {/* Roster Selector */}
          <div className="pt-2 border-t border-slate-100">
            <label
              htmlFor="roster-select"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2"
            >
              Or Select Any User (2 Managers + 20 Employees)
            </label>
            <div className="flex gap-2 min-w-0">
              <select
                id="roster-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="flex-1 min-w-0 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <optgroup label="Managers">
                  {MANAGERS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.title}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Employees (20)">
                  {EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.department} ({emp.title})
                    </option>
                  ))}
                </optgroup>
              </select>
              <button
                type="button"
                onClick={handleDropdownLogin}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition cursor-pointer"
              >
                <Users className="w-4 h-4" />
                Enter
              </button>
            </div>
          </div>

          {/* Email Sign In */}
          <form onSubmit={handleEmailLogin} className="pt-2 border-t border-slate-100 space-y-2">
            <label
              htmlFor="email-login"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Sign in with Crystal Email
            </label>
            <div className="flex gap-2 min-w-0">
              <input
                id="email-login"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="e.g. ananya.verma@crystalgroup.in"
                className="flex-1 min-w-0 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="shrink-0 px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition cursor-pointer"
              >
                Sign in
              </button>
            </div>
            {error && <p className="text-xs text-rose-600">{error}</p>}
          </form>
        </div>
      </div>
    </div>
  );
}
