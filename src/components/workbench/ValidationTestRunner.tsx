import React, { useMemo, useState } from 'react';
import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { runValidatorTestSuite } from '../../utils/validatorSuite';
import {
  validateCategoryName,
  validateDueDate,
  validateTaskDescription,
  validateTaskTitle,
} from '../../utils/validators';
import { useTodo } from '../../context/TodoContext';

export const ValidationTestRunner: React.FC = () => {
  const { state } = useTodo();
  const [runCount, setRunCount] = useState(1);

  const results = useMemo(() => {
    void runCount;
    return runValidatorTestSuite();
  }, [runCount]);

  const passedCount = results.filter((r) => r.passed).length;

  // Interactive sandbox inputs
  const [sandboxTitle, setSandboxTitle] = useState('ab');
  const [sandboxDesc, setSandboxDesc] = useState('');
  const [sandboxCategory, setSandboxCategory] = useState('work');
  const [sandboxDue, setSandboxDue] = useState('2025-01-01');

  const titleCheck = validateTaskTitle(sandboxTitle);
  const descCheck = validateTaskDescription(sandboxDesc);
  const catCheck = validateCategoryName(sandboxCategory, state.categories);
  const dateCheck = validateDueDate(sandboxDue);

  return (
    <div className="flex h-[740px] flex-col overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            validators.ts Unit Test Suite
          </h3>
          <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
            {passedCount} of {results.length} assertions passed · Executed
            directly against shared TypeScript validators
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRunCount((c) => c + 1)}
          className="inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-indigo-700 px-4 text-xs font-bold text-white hover:bg-indigo-800"
        >
          <Play className="h-3.5 w-3.5" />
          <span>Re-run Suite</span>
        </button>
      </div>

      {/* Live Assertion Table */}
      <div className="mt-4 space-y-2">
        {results.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
          >
            <div className="flex items-start gap-2.5">
              {item.passed ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              )}
              <div>
                <p className="text-xs font-semibold text-slate-900">
                  {item.suite} · {item.name}
                </p>
                <p className="text-[11px] text-slate-500">{item.details}</p>
              </div>
            </div>
            <span
              className={`shrink-0 font-mono text-[11px] font-semibold ${
                item.passed ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {item.passed ? 'PASS' : 'FAIL'}
            </span>
          </div>
        ))}
      </div>

      {/* Interactive Rule Sandbox */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <h4 className="text-sm font-bold text-slate-900">
          Interactive Validator Playground
        </h4>
        <p className="mt-0.5 text-xs text-slate-500">
          Probe edge cases against the live validation functions used by both
          Expo forms.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Title (3–60 chars, trimmed)
            </label>
            <input
              type="text"
              value={sandboxTitle}
              onChange={(e) => setSandboxTitle(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
            />
            <p
              className={`mt-1 text-[11px] font-medium ${
                titleCheck.isValid ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {titleCheck.isValid ? 'Valid title' : titleCheck.error}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Category (unique case-insensitive, max 20)
            </label>
            <input
              type="text"
              value={sandboxCategory}
              onChange={(e) => setSandboxCategory(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
            />
            <p
              className={`mt-1 text-[11px] font-medium ${
                catCheck.isValid ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {catCheck.isValid ? 'Valid category name' : catCheck.error}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Due Date (YYYY-MM-DD, not past)
            </label>
            <input
              type="text"
              value={sandboxDue}
              onChange={(e) => setSandboxDue(e.target.value)}
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900"
            />
            <p
              className={`mt-1 text-[11px] font-medium ${
                dateCheck.isValid ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {dateCheck.isValid ? 'Valid due date' : dateCheck.error}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Description (max 250 chars)
            </label>
            <input
              type="text"
              value={sandboxDesc}
              onChange={(e) => setSandboxDesc(e.target.value)}
              placeholder="Optional description"
              className="mt-1 min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900"
            />
            <p
              className={`mt-1 text-[11px] font-medium ${
                descCheck.isValid ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {descCheck.isValid
                ? `Valid (${sandboxDesc.trim().length}/250)`
                : descCheck.error}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
