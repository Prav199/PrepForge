'use client';

import React, { useState, useEffect } from 'react';
import {
  Code2,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  X,
  BookOpen,
} from 'lucide-react';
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

  // AI Coach State
  const [coachProblem, setCoachProblem] = useState<any>(null);
  const [currentHintLevel, setCurrentHintLevel] = useState(1);
  const [coachData, setCoachData] = useState<any>(null);
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  // Notes Modal State
  const [activeNotesProblem, setActiveNotesProblem] = useState<any>(null);
  const [noteText, setNoteText] = useState('');

  const topics = [
    'All',
    'Arrays',
    'Strings',
    'Linked Lists',
    'Stacks',
    'Queues',
    'Hashing',
    'Binary Search',
    'Trees',
    'BST',
    'Heap',
    'Graphs',
    'Greedy',
    'Backtracking',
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

  const openAICoach = async (prob: any, level = 1) => {
    setCoachProblem(prob);
    setCurrentHintLevel(level);
    setIsCoachLoading(true);

    try {
      const res = await fetch('/api/dsa/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problemId: prob.id, hintLevel: level }),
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

  const handleNextHint = () => {
    if (currentHintLevel < 5 && coachProblem) {
      const nextLvl = currentHintLevel + 1;
      openAICoach(coachProblem, nextLvl);
    }
  };

  const saveNotes = async () => {
    if (!activeNotesProblem) return;
    try {
      await fetch('/api/dsa/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: activeNotesProblem.id,
          status: activeNotesProblem.status,
          notes: noteText,
        }),
      });
      setProblems((prev) =>
        prev.map((p) => (p.id === activeNotesProblem.id ? { ...p, notes: noteText } : p))
      );
      setActiveNotesProblem(null);
    } catch (err) {
      console.error(err);
    }
  };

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
            DSA Progress Tracker
            <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-0.5 text-xs font-semibold text-emerald-400">
              AI Coach
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Curated 15-topic mastery with 5-tier progressive hint revelation
          </p>
        </div>

        {/* Analytics Summary Pills */}
        {analytics && (
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3 py-1.5 text-emerald-400">
              {analytics.totalSolved} / {analytics.totalProblems} Solved
            </span>
            <span className="rounded-xl border border-amber-500/30 bg-amber-950/20 px-3 py-1.5 text-amber-400">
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
      <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-4 space-y-3 shadow-lg">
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
      <div className="rounded-2xl border border-slate-800 bg-[#0c1222] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Problem Title</th>
                <th className="px-5 py-3.5">Topic</th>
                <th className="px-5 py-3.5">Difficulty</th>
                <th className="px-5 py-3.5">Platform</th>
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

                    {/* Problem Title & Notes preview */}
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-white flex items-center gap-1.5">
                        {p.title}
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
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-300">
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

                    {/* Platform */}
                    <td className="px-5 py-3.5 text-slate-400">{p.platform}</td>

                    {/* Actions */}
                    <td className="px-5 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => {
                          setActiveNotesProblem(p);
                          setNoteText(p.notes || '');
                        }}
                        className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:bg-slate-800"
                      >
                        Notes
                      </button>

                      <button
                        onClick={() => openAICoach(p, 1)}
                        className="rounded-lg bg-blue-600/20 border border-blue-500/30 px-3 py-1 text-[11px] font-bold text-blue-400 hover:bg-blue-600 hover:text-white transition-all inline-flex items-center gap-1"
                      >
                        <Sparkles className="h-3 w-3" /> AI Coach
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Progressive Hint Coach Drawer / Modal */}
      {coachProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#0c1222] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 p-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">
                  AI Progressive Coach
                </span>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  {coachProblem.title}
                  <span className="text-xs text-slate-400">({coachProblem.topic})</span>
                </h3>
              </div>
              <button
                onClick={() => setCoachProblem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Hint Tier Stepper */}
            <div className="grid grid-cols-5 border-b border-slate-800 bg-slate-950/60 p-3 text-center text-xs">
              {[
                { lvl: 1, name: 'Hint 1' },
                { lvl: 2, name: 'Hint 2' },
                { lvl: 3, name: 'Approach' },
                { lvl: 4, name: 'Detailed' },
                { lvl: 5, name: 'Solution' },
              ].map((step) => (
                <button
                  key={step.lvl}
                  onClick={() => openAICoach(coachProblem, step.lvl)}
                  className={cn(
                    'py-1.5 px-2 font-bold rounded-lg transition-all',
                    currentHintLevel === step.lvl
                      ? 'bg-blue-600 text-white shadow-md'
                      : currentHintLevel > step.lvl
                      ? 'text-blue-400 bg-blue-950/30'
                      : 'text-slate-500 hover:text-slate-300'
                  )}
                >
                  {step.name}
                </button>
              ))}
            </div>

            {/* Hint Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isCoachLoading ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                  <Sparkles className="h-8 w-8 text-blue-400 animate-spin mb-2" />
                  <p className="text-xs">Generating progressive hint...</p>
                </div>
              ) : coachData ? (
                <>
                  <div className="rounded-xl border border-blue-500/20 bg-blue-950/10 p-4">
                    <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block mb-2">
                      Level {coachData.hintLevel} — {coachData.levelName}
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap font-mono">
                      {coachData.content}
                    </p>
                  </div>

                  {coachData.timeComplexity && (
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg bg-slate-900/60 p-3 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Time Complexity</span>
                        <span className="font-bold text-emerald-400">{coachData.timeComplexity}</span>
                      </div>
                      <div className="rounded-lg bg-slate-900/60 p-3 border border-slate-800">
                        <span className="text-slate-400 block text-[10px]">Space Complexity</span>
                        <span className="font-bold text-blue-400">{coachData.spaceComplexity}</span>
                      </div>
                    </div>
                  )}

                  {coachData.edgeCases && (
                    <div className="rounded-lg bg-slate-900/60 p-3 border border-slate-800 text-xs">
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block mb-1">
                        Edge Cases To Verify
                      </span>
                      <ul className="list-disc list-inside text-slate-300 space-y-0.5">
                        {coachData.edgeCases.map((e: string, idx: number) => (
                          <li key={idx}>{e}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : null}
            </div>

            {/* Drawer Footer */}
            <div className="flex items-center justify-between border-t border-slate-800 p-4 bg-slate-900/80">
              <span className="text-[11px] text-slate-400">
                Hint level {currentHintLevel} of 5
              </span>
              <div className="flex gap-2">
                {currentHintLevel < 5 ? (
                  <button
                    onClick={handleNextHint}
                    className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-blue-500 flex items-center gap-1.5"
                  >
                    Reveal Next Tier <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      handleUpdateStatus(coachProblem.id, 'SOLVED');
                      setCoachProblem(null);
                    }}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-emerald-500 flex items-center gap-1.5"
                  >
                    Mark Problem Solved <CheckCircle2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes Modal */}
      {activeNotesProblem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0c1222] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Notes for {activeNotesProblem.title}</h3>
              <button
                onClick={() => setActiveNotesProblem(null)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <textarea
              rows={5}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Record your solution approach, tricky edge cases, or revision bookmarks..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none font-mono"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setActiveNotesProblem(null)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                onClick={saveNotes}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
