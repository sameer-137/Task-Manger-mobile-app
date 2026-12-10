import React, { useState } from 'react';
import { TodoProvider } from './context/TodoContext';
import { MobileSimulator } from './components/mobile/MobileSimulator';
import { CodeExplorer } from './components/workbench/CodeExplorer';
import { ValidationTestRunner } from './components/workbench/ValidationTestRunner';
import { SetupGuide } from './components/workbench/SetupGuide';

type WorkbenchTab = 'code' | 'tests' | 'guide';

export default function App() {
  const [workbenchTab, setWorkbenchTab] = useState<WorkbenchTab>('code');
  const [mobileFocusView, setMobileFocusView] = useState<'app' | WorkbenchTab>('app');
  const [createTaskSignal, setCreateTaskSignal] = useState(0);

  const handleNavSelect = (target: 'app' | WorkbenchTab) => {
    if (target === 'app') {
      setMobileFocusView('app');
      return;
    }
    setWorkbenchTab(target);
    setMobileFocusView(target);
  };

  return (
    <TodoProvider>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        {/* 3-Zone Top Bar Contract */}
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
            {/* Zone 1: Single-line Wordmark */}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                handleNavSelect('app');
              }}
              className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-slate-900"
            >
              T-MAN TASK MANAGER
            </a>

            {/* Zone 2: Concise single-line nav links */}
            <nav
              aria-label="Primary sections"
              className="hidden items-center gap-6 text-sm font-medium text-slate-600 lg:flex"
            >
              <button
                type="button"
                onClick={() => handleNavSelect('app')}
                className="shrink-0 whitespace-nowrap underline-offset-4 hover:text-slate-900 hover:underline"
              >
                Mobile App
              </button>
              <button
                type="button"
                onClick={() => handleNavSelect('code')}
                className={`shrink-0 whitespace-nowrap underline-offset-4 hover:text-slate-900 hover:underline ${
                  workbenchTab === 'code' ? 'font-semibold text-indigo-700' : ''
                }`}
              >
                Expo Codebase
              </button>
              <button
                type="button"
                onClick={() => handleNavSelect('tests')}
                className={`shrink-0 whitespace-nowrap underline-offset-4 hover:text-slate-900 hover:underline ${
                  workbenchTab === 'tests' ? 'font-semibold text-indigo-700' : ''
                }`}
              >
                Validation Tests
              </button>
              <button
                type="button"
                onClick={() => handleNavSelect('guide')}
                className={`shrink-0 whitespace-nowrap underline-offset-4 hover:text-slate-900 hover:underline ${
                  workbenchTab === 'guide' ? 'font-semibold text-indigo-700' : ''
                }`}
              >
                Setup Guide
              </button>
            </nav>

            {/* Zone 3: Single Primary Action */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileFocusView('app');
                  setCreateTaskSignal((s) => s + 1);
                }}
                className="min-h-[40px] shrink-0 whitespace-nowrap rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
              >
                New Task
              </button>
            </div>
          </div>
        </header>

        {/* Main Studio Workspace */}
        <main id="top" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
          {/* Mobile View Switcher (visible only below lg breakpoint) */}
          {mobileFocusView !== 'app' && (
            <div className="mb-4 flex items-center justify-between lg:hidden">
              <button
                type="button"
                onClick={() => setMobileFocusView('app')}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800"
              >
                Back to Mobile App
              </button>
              <div className="flex gap-1 rounded-lg bg-slate-200/70 p-1">
                {(['code', 'tests', 'guide'] as WorkbenchTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => handleNavSelect(tab)}
                    className={`min-h-[36px] rounded-md px-2.5 text-xs font-semibold capitalize ${
                      workbenchTab === tab
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Desktop 2-Column Split / Mobile Single Focus */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[430px_1fr]">
            {/* Left: Interactive Mobile To-Do App */}
            <section
              aria-label="Interactive Mobile To-Do App"
              className={mobileFocusView === 'app' ? 'block' : 'hidden lg:block'}
            >
              <div className="mb-3 flex items-baseline justify-between">
                <h1 className="text-lg font-bold text-slate-900">
                  Interactive Mobile Preview
                </h1>
                <span className="text-xs text-slate-500">
                  Tabs · Stack · Swipe · Validation
                </span>
              </div>
              <MobileSimulator
                createTaskSignal={createTaskSignal}
                onOpenWorkbenchSection={(sec) => handleNavSelect(sec)}
              />
            </section>

            {/* Right: Expo React Native Deliverables Workbench */}
            <section
              aria-label="Expo Codebase and Deliverables"
              className={mobileFocusView !== 'app' ? 'block' : 'hidden lg:block'}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    React Native (Expo) TypeScript Deliverables
                  </h2>
                </div>

                <div
                  role="tablist"
                  aria-label="Deliverable sections"
                  className="inline-flex rounded-lg bg-slate-200/70 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={workbenchTab === 'code'}
                    onClick={() => setWorkbenchTab('code')}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors ${
                      workbenchTab === 'code'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Codebase
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={workbenchTab === 'tests'}
                    onClick={() => setWorkbenchTab('tests')}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors ${
                      workbenchTab === 'tests'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Unit Tests
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={workbenchTab === 'guide'}
                    onClick={() => setWorkbenchTab('guide')}
                    className={`min-h-[36px] whitespace-nowrap rounded-md px-3 text-xs font-semibold transition-colors ${
                      workbenchTab === 'guide'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Setup & Run Guide
                  </button>
                </div>
              </div>

              {workbenchTab === 'code' && <CodeExplorer />}
              {workbenchTab === 'tests' && <ValidationTestRunner />}
              {workbenchTab === 'guide' && <SetupGuide />}
            </section>
          </div>
        </main>
      </div>
    </TodoProvider>
  );
}
