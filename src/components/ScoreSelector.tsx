'use client';

import { SCORE_LABELS } from '@/lib/roster';

interface ScoreSelectorProps {
  label: string;
  description: string;
  value: number;
  onChange: (value: number) => void;
}

export function ScoreSelector({
  label,
  description,
  value,
  onChange,
}: ScoreSelectorProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
      <div className="flex items-center justify-between gap-2 mb-1">
        <div>
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
          {value}/5 · {SCORE_LABELS[value]}
        </span>
      </div>
      <div className="mt-2.5 grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((num) => {
          const active = value === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`py-2 rounded-lg text-sm font-semibold border transition cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
}
