'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Code2,
  Sparkles,
  Search,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
  Lightbulb,
  X,
  Play,
  Send,
  RotateCcw,
  Check,
  Maximize2,
  Minimize2,
  Terminal,
  HelpCircle,
  FileCode2,
  ArrowLeft,
  Flame,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from '@/lib/utils';

export default function DSAPage() {
  const [problems, setProblems] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [selectedTopic, setSelectedTopic] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Active Problem in Workbench Mode
  const [activeProblem, setActiveProblem] = useState<any>(null);
  const [workbenchTab, setWorkbenchTab] = useState<'description' | 'hints' | 'solution' | 'notes'>('description');
  const [selectedLanguage, setSelectedLanguage] = useState<'typescript' | 'javascript' | 'python' | 'java' | 'cpp'>('typescript');
  const [code, setCode] = useState('');
  const [customInput, setCustomInput] = useState('');
  const [consoleTab, setConsoleTab] = useState<'testcases' | 'custom' | 'output' | 'verdict'>('testcases');
  const [selectedTestCaseIndex, setSelectedTestCaseIndex] = useState(0);

  // Execution states
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [submissionVerdict, setSubmissionVerdict] = useState<any>(null);

  // Timer Stopwatch in Workbench
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // AI Coach state
  const [currentHintLevel, setCurrentHintLevel] = useState(1);
  const [coachData, setCoachData] = useState<any>(null);
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  // Quick Notes modal state for table view
  const [quickNotesProblem, setQuickNotesProblem] = useState<any>(null);
  const [quickNoteText, setQuickNoteText] = useState('');

  const topics = [
    'All',
    'Arrays',
    'Strings',
    'Linked Lists',
    'Stacks',
    'Queues',
    'Binary Search',
    'Trees',
    'BST',
    'Graphs',
    'Dynamic Programming',
    'Bit Manipulation',
  ];

  const fetchProblems = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedTopic !== 'All') params.append('topic', selectedTopic);
      if (selectedDifficulty !== 'All') params.append('difficulty', selectedDifficulty);
      if (selectedStatus !== 'All') params.append('status', selectedStatus);
      if (searchQuery) params.append('search', searchQuery);

      const res = await fetch(`/api/dsa/problems?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setProblems(data.problems);
        }
      }
    } catch (err) {
      console.error('Error fetching problems:', err);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/dsa/analytics');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setAnalytics(data.analytics);
        }
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    Promise.all([fetchProblems(), fetchAnalytics()]).finally(() => setIsLoading(false));
  }, [selectedTopic, selectedDifficulty, selectedStatus, searchQuery]);

  // Stopwatch timer
  useEffect(() => {
    let interval: any = null;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Helper to generate language boilerplates
  const getBoilerplate = (prob: any, lang: string) => {
    const fnName = prob.title.replace(/[^a-zA-Z0-9]/g, '');
    const camelFn = fnName.charAt(0).toLowerCase() + fnName.slice(1);

    switch (lang) {
      case 'typescript':
        return prob.solution || `function ${camelFn}(nums: number[], target?: number): any {\n  // Write your optimal ${prob.topic} solution here\n  \n}`;
      case 'javascript':
        return `/**\n * @param {any} input\n * @return {any}\n */\nfunction ${camelFn}(nums, target) {\n  // Write your solution here\n  \n}`;
      case 'python':
        return `class Solution:\n    def ${camelFn}(self, nums: list[int], target: int = 0) -> any:\n        # Write your solution here\n        pass`;
      case 'java':
        return `class Solution {\n    public int[] ${camelFn}(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}`;
      case 'cpp':
        return `class Solution {\npublic:\n    vector<int> ${camelFn}(vector<int>& nums, int target) {\n        // Write your solution here\n    }\n};`;
      default:
        return `// Start coding your solution for ${prob.title}`;
    }
  };

  const openWorkbench = (prob: any) => {
    setActiveProblem(prob);
    setCode(getBoilerplate(prob, selectedLanguage));
    setWorkbenchTab('description');
    setConsoleTab('testcases');
    setRunResult(null);
    setSubmissionVerdict(null);
    setTimerSeconds(0);
    setIsTimerRunning(true);
    setCurrentHintLevel(1);
    setCoachData(null);
  };

  const closeWorkbench = () => {
    setActiveProblem(null);
    setIsTimerRunning(false);
    fetchProblems();
    fetchAnalytics();
  };

  const handleLanguageChange = (lang: any) => {
    setSelectedLanguage(lang);
    if (activeProblem) {
      setCode(getBoilerplate(activeProblem, lang));
    }
  };

  const handleUpdateStatus = async (problemId: string, newStatus: string) => {
    try {
      const res = await fetch('/api/dsa/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId, status: newStatus }),
      });
      if (res.ok) {
        setProblems((prev) =>
          prev.map((p) => (p.id === problemId ? { ...p, status: newStatus } : p))
        );
        fetchAnalytics();
      }
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const fetchHint = async (level: number) => {
    if (!activeProblem) return;
    setCurrentHintLevel(level);
    setIsCoachLoading(true);

    try {
      const res = await fetch('/api/dsa/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: activeProblem.id, hintLevel: level }),
      });

      const data = await res.json();
      if (data.success) {
        setCoachData(data.hint);
      }
    } catch (err) {
      console.error('Coach fetch error:', err);
    } finally {
      setIsCoachLoading(false);
    }
  };

  const handleRunCode = async () => {
    if (!activeProblem || !code.trim()) return;
    setIsRunningCode(true);
    setConsoleTab('output');

    try {
      const res = await fetch('/api/dsa/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: activeProblem.id,
          code,
          language: selectedLanguage,
          customInput: consoleTab === 'custom' ? customInput : undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setRunResult(data);
      } else {
        setRunResult({ stdout: `Error: ${data.error}`, allPassed: false });
      }
    } catch (err: any) {
      setRunResult({ stdout: `Network error: ${err.message}`, allPassed: false });
    } finally {
      setIsRunningCode(false);
    }
  };

  const handleSubmitSolution = async () => {
    if (!activeProblem || !code.trim()) return;
    setIsSubmitting(true);
    setConsoleTab('verdict');

    try {
      const res = await fetch('/api/dsa/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: activeProblem.id,
          code,
          language: selectedLanguage,
          timeTakenMinutes: Math.max(1, Math.round(timerSeconds / 60)),
        }),
      });

      const data = await res.json();
      if (data.success) {
        setSubmissionVerdict(data);
        if (data.allPassed) {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#3b82f6', '#10b981', '#6366f1'],
          });
          setIsTimerRunning(false);
          setActiveProblem((prev: any) => ({ ...prev, status: 'SOLVED' }));
        }
      } else {
        setSubmissionVerdict({ allPassed: false, error: data.error });
      }
    } catch (err: any) {
      setSubmissionVerdict({ allPassed: false, error: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Sample default test cases for active problem
  const getProblemTestCases = (prob: any) => {
    return [
      { id: 1, input: '[2, 7, 11, 15], 9', expected: '[0, 1]' },
      { id: 2, input: '[3, 2, 4], 6', expected: '[1, 2]' },
      { id: 3, input: '[3, 3], 6', expected: '[0, 1]' },
    ];
  };

  // ==========================================
  // 1. WORKBENCH & COMPILER FULL VIEW
  // ==========================================
  if (activeProblem) {
    const testCases = getProblemTestCases(activeProblem);

    return (
      <div className="flex flex-col h-[calc(100vh-5.5rem)] -m-4 sm:-m-6 bg-[#080c16] text-slate-200 overflow-hidden">
        {/* Top Workbench Navbar */}
        <div className="h-14 border-b border-slate-800 bg-[#0d121f] px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={closeWorkbench}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Problem List
            </button>

            <div className="h-4 w-px bg-slate-800 hidden sm:block" />

            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-white tracking-tight">{activeProblem.title}</span>
              <span
                className={cn(
                  'rounded px-2 py-0.5 text-[10px] font-bold',
                  activeProblem.difficulty === 'Easy'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : activeProblem.difficulty === 'Medium'
                    ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                )}
              >
                {activeProblem.difficulty}
              </span>
              <span className="rounded bg-slate-800/80 px-2 py-0.5 text-[10px] font-semibold text-slate-400 border border-slate-700/60 hidden sm:inline-block">
                {activeProblem.topic}
              </span>
            </div>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3">
            {/* Stopwatch */}
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-900/80 border border-slate-800 px-2.5 py-1 text-xs font-mono text-slate-300">
              <Clock className="h-3.5 w-3.5 text-blue-400" />
              <span>{formatTimer(timerSeconds)}</span>
            </div>

            {/* Language Selector */}
            <select
              value={selectedLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-blue-400 focus:outline-none focus:border-blue-500"
            >
              <option value="typescript">TypeScript</option>
              <option value="javascript">JavaScript</option>
              <option value="python">Python 3</option>
              <option value="java">Java 17</option>
              <option value="cpp">C++ 20</option>
            </select>

            {/* Run Button */}
            <button
              onClick={handleRunCode}
              disabled={isRunningCode}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition-all disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 text-emerald-400 fill-emerald-400" />
              <span>{isRunningCode ? 'Running...' : 'Run Code'}</span>
            </button>

            {/* Submit Button */}
            <button
              onClick={handleSubmitSolution}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-500 transition-all disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isSubmitting ? 'Evaluating...' : 'Submit'}</span>
            </button>
          </div>
        </div>

        {/* Split Workstation Pane */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 overflow-hidden">
          {/* LEFT COLUMN: Problem Details, 5-Tier AI Hints, Solution */}
          <div className="lg:col-span-5 border-r border-slate-800 flex flex-col bg-[#0b0f1a] overflow-hidden">
            {/* Left Tabs */}
            <div className="flex border-b border-slate-800 bg-[#090d16] px-3 gap-1">
              {[
                { key: 'description', label: 'Description', icon: FileCode2 },
                { key: 'hints', label: '5-Tier AI Coach', icon: Sparkles },
                { key: 'solution', label: 'Reference Solution', icon: Award },
                { key: 'notes', label: 'Notes', icon: HelpCircle },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = workbenchTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => {
                      setWorkbenchTab(tab.key as any);
                      if (tab.key === 'hints' && !coachData) fetchHint(1);
                    }}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold border-b-2 transition-all',
                      isActive
                        ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Left Content Area */}
            <div className="flex-1 overflow-y-auto p-5 text-xs leading-relaxed space-y-5">
              {/* TAB 1: Description */}
              {workbenchTab === 'description' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h2 className="text-base font-bold text-white">{activeProblem.title}</h2>
                    <p className="text-slate-300 whitespace-pre-line leading-relaxed font-sans">
                      {activeProblem.description}
                    </p>
                  </div>

                  {/* Complexity Notes if available */}
                  {activeProblem.complexity && (
                    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Target Complexity</span>
                      <span className="font-mono text-emerald-400 font-semibold">{activeProblem.complexity}</span>
                    </div>
                  )}

                  {/* Approach Highlights */}
                  {activeProblem.approach && (
                    <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-3.5 text-slate-300">
                      <span className="font-bold text-blue-400 block mb-1">Recommended Approach:</span>
                      <p>{activeProblem.approach}</p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: 5-Tier AI Hints */}
              {workbenchTab === 'hints' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-5 gap-1 border-b border-slate-800 pb-3">
                    {[
                      { lvl: 1, name: 'Hint 1' },
                      { lvl: 2, name: 'Hint 2' },
                      { lvl: 3, name: 'Approach' },
                      { lvl: 4, name: 'Detailed' },
                      { lvl: 5, name: 'Code' },
                    ].map((step) => (
                      <button
                        key={step.lvl}
                        onClick={() => fetchHint(step.lvl)}
                        className={cn(
                          'py-1.5 px-1 font-bold rounded-lg text-[11px] transition-all text-center',
                          currentHintLevel === step.lvl
                            ? 'bg-blue-600 text-white shadow-sm'
                            : currentHintLevel > step.lvl
                            ? 'text-blue-400 bg-blue-950/40 border border-blue-500/30'
                            : 'text-slate-500 bg-slate-900/50 hover:text-slate-300'
                        )}
                      >
                        {step.name}
                      </button>
                    ))}
                  </div>

                  {isCoachLoading ? (
                    <div className="py-12 flex flex-col items-center justify-center text-slate-400 space-y-2">
                      <Sparkles className="h-6 w-6 text-blue-400 animate-spin" />
                      <p className="text-xs">Unlocking tier {currentHintLevel} progressive hint...</p>
                    </div>
                  ) : coachData ? (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 block mb-1.5">
                          Level {coachData.hintLevel} — {coachData.levelName}
                        </span>
                        <p className="text-xs text-slate-200 font-mono whitespace-pre-wrap leading-relaxed">
                          {coachData.content}
                        </p>
                      </div>

                      {currentHintLevel < 5 && (
                        <button
                          onClick={() => fetchHint(currentHintLevel + 1)}
                          className="w-full rounded-xl border border-slate-700 bg-slate-900/80 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition-colors flex items-center justify-center gap-1"
                        >
                          Reveal Tier {currentHintLevel + 1} Hint <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>
              )}

              {/* TAB 3: Reference Solution */}
              {workbenchTab === 'solution' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-white">Optimal Reference Solution</span>
                    <span className="font-mono text-emerald-400 font-semibold">{activeProblem.complexity || 'O(N)'}</span>
                  </div>
                  <pre className="rounded-xl border border-slate-800 bg-[#080c16] p-4 text-[11px] font-mono text-slate-200 overflow-x-auto leading-relaxed">
                    {activeProblem.solution || '// Solution available upon submission.'}
                  </pre>
                </div>
              )}

              {/* TAB 4: Notes */}
              {workbenchTab === 'notes' && (
                <div className="space-y-3">
                  <span className="font-bold text-white block">Personal Notes & Gotchas</span>
                  <textarea
                    rows={8}
                    value={activeProblem.notes || ''}
                    onChange={(e) => setActiveProblem({ ...activeProblem, notes: e.target.value })}
                    placeholder="Write key edge cases, tricky conditions, or revision reminders for this problem..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none font-mono"
                  />
                  <button
                    onClick={() => handleUpdateStatus(activeProblem.id, activeProblem.status || 'ATTEMPTED')}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                  >
                    Save Notes
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Code Editor + Testbench Runner */}
          <div className="lg:col-span-7 flex flex-col bg-[#090d16] overflow-hidden">
            {/* Editor Toolbar */}
            <div className="h-9 border-b border-slate-800 bg-[#0a0f1d] px-4 flex items-center justify-between text-[11px] text-slate-400">
              <span className="font-mono font-medium flex items-center gap-1.5 text-slate-300">
                <Code2 className="h-3.5 w-3.5 text-blue-400" />
                solution.{selectedLanguage === 'python' ? 'py' : selectedLanguage === 'java' ? 'java' : selectedLanguage === 'cpp' ? 'cpp' : 'ts'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCode(getBoilerplate(activeProblem, selectedLanguage))}
                  className="flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              </div>
            </div>

            {/* Code Textarea Area */}
            <div className="flex-1 relative overflow-hidden bg-[#070b14]">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Tab') {
                    e.preventDefault();
                    const start = e.currentTarget.selectionStart;
                    const end = e.currentTarget.selectionEnd;
                    setCode(code.substring(0, start) + '  ' + code.substring(end));
                    setTimeout(() => {
                      if (e.target) {
                        (e.target as any).selectionStart = (e.target as any).selectionEnd = start + 2;
                      }
                    }, 0);
                  }
                  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    handleRunCode();
                  }
                }}
                spellCheck={false}
                className="w-full h-full p-4 bg-transparent text-slate-100 font-mono text-xs leading-relaxed focus:outline-none resize-none selection:bg-blue-600/40"
              />
            </div>

            {/* Bottom Testbench & Console Runner */}
            <div className="h-64 border-t border-slate-800 bg-[#0a0e1c] flex flex-col shrink-0">
              {/* Console Tabs */}
              <div className="flex items-center justify-between border-b border-slate-800 bg-[#080c18] px-3">
                <div className="flex gap-1">
                  {[
                    { key: 'testcases', label: 'Test Cases', icon: CheckCircle2 },
                    { key: 'custom', label: 'Custom Input', icon: Terminal },
                    { key: 'output', label: 'Execution Output', icon: Play },
                    { key: 'verdict', label: 'Submission Verdict', icon: Award },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const isActive = consoleTab === tab.key;
                    return (
                      <button
                        key={tab.key}
                        onClick={() => setConsoleTab(tab.key as any)}
                        className={cn(
                          'flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold border-b-2 transition-all',
                          isActive
                            ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                        )}
                      >
                        <Icon className="h-3 w-3" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {runResult && (
                  <span className="text-[11px] font-mono text-slate-400">
                    Runtime: <strong className="text-emerald-400">{runResult.runtimeMs}ms</strong> | Memory: <strong className="text-blue-400">{runResult.memoryMb}</strong>
                  </span>
                )}
              </div>

              {/* Console Body Area */}
              <div className="flex-1 overflow-y-auto p-3.5 text-xs font-mono">
                {/* 1. TEST CASES TAB */}
                {consoleTab === 'testcases' && (
                  <div className="space-y-3">
                    <div className="flex gap-1.5">
                      {testCases.map((tc, idx) => (
                        <button
                          key={tc.id}
                          onClick={() => setSelectedTestCaseIndex(idx)}
                          className={cn(
                            'rounded-lg px-3 py-1 text-[11px] font-semibold border transition-all',
                            selectedTestCaseIndex === idx
                              ? 'bg-blue-600 text-white border-blue-500'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                          )}
                        >
                          Case {idx + 1}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">Input:</span>
                        <div className="rounded-lg bg-[#070a14] border border-slate-800 p-2 text-slate-200">
                          {testCases[selectedTestCaseIndex]?.input}
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold block mb-0.5">Expected Output:</span>
                        <div className="rounded-lg bg-[#070a14] border border-slate-800 p-2 text-emerald-400">
                          {testCases[selectedTestCaseIndex]?.expected}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. CUSTOM INPUT TAB */}
                {consoleTab === 'custom' && (
                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-400 font-semibold block">Enter custom input arguments:</span>
                    <input
                      type="text"
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="e.g. [2, 7, 11, 15], 9"
                      className="w-full rounded-lg border border-slate-700 bg-[#070a14] p-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                    />
                    <p className="text-[10px] text-slate-500">
                      Click "Run Code" above to execute your solution against this custom input.
                    </p>
                  </div>
                )}

                {/* 3. EXECUTION OUTPUT TAB */}
                {consoleTab === 'output' && (
                  <div>
                    {isRunningCode ? (
                      <div className="py-8 flex items-center justify-center text-slate-400 gap-2">
                        <Play className="h-4 w-4 text-emerald-400 animate-spin" />
                        <span>Compiling and executing test cases...</span>
                      </div>
                    ) : runResult ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                          <span
                            className={cn(
                              'font-bold text-xs flex items-center gap-1.5',
                              runResult.allPassed ? 'text-emerald-400' : 'text-rose-400'
                            )}
                          >
                            {runResult.allPassed ? '✓ All Sample Tests Passed' : '✗ Test Cases Failed'}
                          </span>
                          <span className="text-slate-400 text-[11px]">
                            Passed {runResult.passCount} / {runResult.totalCount} tests
                          </span>
                        </div>

                        {runResult.results && (
                          <div className="space-y-2">
                            {runResult.results.map((r: any, i: number) => (
                              <div
                                key={i}
                                className={cn(
                                  'p-2.5 rounded-lg border text-[11px] space-y-1',
                                  r.passed
                                    ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200'
                                    : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
                                )}
                              >
                                <div className="flex justify-between font-bold">
                                  <span>Case {r.testCaseIndex}</span>
                                  <span>{r.passed ? 'PASSED' : 'FAILED'}</span>
                                </div>
                                <div className="text-slate-300">Input: {r.input}</div>
                                <div className="text-slate-300">Expected: {r.expected}</div>
                                <div className={r.passed ? 'text-emerald-400' : 'text-rose-400'}>
                                  Actual Output: {r.actual}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {runResult.stdout && (
                          <div>
                            <span className="text-[10px] text-slate-400 block mb-0.5 font-bold">Standard Output:</span>
                            <pre className="rounded bg-[#070a14] border border-slate-800 p-2 text-slate-300 whitespace-pre-wrap text-[11px]">
                              {runResult.stdout}
                            </pre>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-center py-6">
                        Click "Run Code" or press Ctrl+Enter to test your solution.
                      </p>
                    )}
                  </div>
                )}

                {/* 4. SUBMISSION VERDICT TAB */}
                {consoleTab === 'verdict' && (
                  <div>
                    {isSubmitting ? (
                      <div className="py-8 flex items-center justify-center text-slate-400 gap-2">
                        <Send className="h-4 w-4 text-emerald-400 animate-spin" />
                        <span>Running solution against full hidden evaluation suite...</span>
                      </div>
                    ) : submissionVerdict ? (
                      <div className="space-y-3">
                        {submissionVerdict.allPassed ? (
                          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 space-y-3">
                            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                              <CheckCircle2 className="h-5 w-5" />
                              <span>Accepted — 100% Tests Passed!</span>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-xs">
                              <div className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
                                <span className="text-slate-400 text-[10px] block">Runtime</span>
                                <span className="font-bold text-white">{submissionVerdict.runtimeMs} ms</span>
                                <span className="text-[10px] text-emerald-400 block">Faster than {submissionVerdict.percentile}%</span>
                              </div>
                              <div className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
                                <span className="text-slate-400 text-[10px] block">Memory</span>
                                <span className="font-bold text-white">{submissionVerdict.memoryMb}</span>
                                <span className="text-[10px] text-blue-400 block">Optimal allocation</span>
                              </div>
                              <div className="rounded-lg bg-slate-900/80 p-2.5 border border-slate-800">
                                <span className="text-slate-400 text-[10px] block">New Readiness</span>
                                <span className="font-bold text-emerald-400">{submissionVerdict.newReadinessScore}/100</span>
                                <span className="text-[10px] text-slate-400 block">{submissionVerdict.grade}</span>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 space-y-2">
                            <div className="text-rose-400 font-bold text-sm">
                              ✗ Wrong Answer / Execution Failed
                            </div>
                            <p className="text-slate-300 text-xs">
                              Passed {submissionVerdict.passedTests} out of {submissionVerdict.totalTests} tests.
                            </p>
                            {submissionVerdict.failedTestCase && (
                              <div className="rounded bg-[#070a14] p-3 text-[11px] border border-slate-800 space-y-1">
                                <div>Input: {submissionVerdict.failedTestCase.input}</div>
                                <div>Expected: {submissionVerdict.failedTestCase.expected}</div>
                                <div className="text-rose-400">Actual Output: {submissionVerdict.failedTestCase.actual}</div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-center py-6">
                        Click "Submit" to validate against all edge cases and record your solved status.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // 2. MAIN PROBLEM CATALOG LIST VIEW
  // ==========================================
  if (isLoading && problems.length === 0) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-800" />
        <div className="h-20 rounded-2xl bg-slate-800/60" />
        <div className="h-96 rounded-2xl bg-slate-800/60" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            DSA Practice & Compiler
            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-0.5 text-xs font-semibold text-blue-400">
              In-Browser IDE
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Solve 30+ top tech interview problems with real-time test verification and 5-tier AI guidance
          </p>
        </div>

        {/* Analytics Summary Pills */}
        {analytics && (
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3.5 py-1.5 text-emerald-400">
              {analytics.totalSolved} / {analytics.totalProblems} Solved
            </span>
            <span className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-3.5 py-1.5 text-amber-400">
              {analytics.revisionBacklogCount} Revisions
            </span>
          </div>
        )}
      </div>

      {/* Weak Area Detection Alert */}
      {analytics?.weakAreaMessage && (
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/30 via-slate-900 to-[#0c1222] p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
          <div className="flex-1 text-xs text-slate-200">
            <strong className="text-amber-400">Identified Weak Spot:</strong> {analytics.weakAreaMessage}
          </div>
        </div>
      )}

      {/* Search & Topic Filters */}
      <div className="rounded-2xl border border-slate-800 bg-[#0d121f] p-4 space-y-3 shadow-lg">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problems, topics, or approaches..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:outline-none"
            >
              <option value="All">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="SOLVED">Solved</option>
              <option value="NEEDS_REVISION">Needs Revision</option>
              <option value="ATTEMPTED">Attempted</option>
              <option value="NOT_STARTED">Not Started</option>
            </select>
          </div>
        </div>

        {/* Topic Horizontal Pills */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
          {topics.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTopic(t)}
              className={cn(
                'whitespace-nowrap rounded-lg px-3 py-1 font-semibold transition-colors',
                selectedTopic === t
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Problems Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0d121f] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Problem Title</th>
                <th className="px-5 py-3.5">Topic</th>
                <th className="px-5 py-3.5">Difficulty</th>
                <th className="px-5 py-3.5">Complexity</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {problems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-slate-500">
                    No problems match your current filters.
                  </td>
                </tr>
              ) : (
                problems.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-900/40 transition-colors">
                    {/* Status Dropdown */}
                    <td className="px-5 py-3.5">
                      <select
                        value={p.status}
                        onChange={(e) => handleUpdateStatus(p.id, e.target.value)}
                        className={cn(
                          'rounded-lg px-2.5 py-1 text-[11px] font-bold border focus:outline-none',
                          p.status === 'SOLVED'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : p.status === 'NEEDS_REVISION'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : p.status === 'ATTEMPTED'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                            : 'bg-slate-900 text-slate-400 border-slate-800'
                        )}
                      >
                        <option value="NOT_STARTED">Not Started</option>
                        <option value="ATTEMPTED">Attempted</option>
                        <option value="SOLVED">Solved</option>
                        <option value="NEEDS_REVISION">Needs Revision</option>
                      </select>
                    </td>

                    {/* Problem Title */}
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <button
                          onClick={() => openWorkbench(p)}
                          className="hover:text-blue-400 text-left transition-colors font-bold"
                        >
                          {p.title}
                        </button>
                        {p.url && (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-slate-500 hover:text-blue-400"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                      {p.notes && (
                        <p className="text-[10px] text-slate-400 italic truncate max-w-xs mt-0.5">
                          Note: {p.notes}
                        </p>
                      )}
                    </td>

                    {/* Topic */}
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-slate-800/80 px-2 py-0.5 text-[10px] font-semibold text-slate-300 border border-slate-700/60">
                        {p.topic}
                      </span>
                    </td>

                    {/* Difficulty */}
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          'font-bold text-[11px]',
                          p.difficulty === 'Easy'
                            ? 'text-emerald-400'
                            : p.difficulty === 'Medium'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        )}
                      >
                        {p.difficulty}
                      </span>
                    </td>

                    {/* Complexity */}
                    <td className="px-5 py-3.5 font-mono text-[11px] text-slate-400">
                      {p.complexity || 'O(N)'}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => openWorkbench(p)}
                        className="rounded-lg bg-blue-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-blue-500 shadow-sm transition-all inline-flex items-center gap-1"
                      >
                        <Play className="h-3 w-3 fill-white" /> Solve in IDE
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
