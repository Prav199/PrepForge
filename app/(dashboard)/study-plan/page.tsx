'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Sparkles,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  Code2,
  FileText,
  Mic,
  Layers,
  ChevronRight,
  Plus,
  RefreshCw,
  Star,
  MessageSquare,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { cn } from '@/lib/utils';

export default function StudyPlanPage() {
  const [plan, setPlan] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generator form modal state
  const [showGenModal, setShowGenModal] = useState(false);
  const [targetRole, setTargetRole] = useState('Backend Developer');
  const [targetCompany, setTargetCompany] = useState('Google & Amazon');
  const [weeklyHours, setWeeklyHours] = useState(18);
  const [targetWeeks, setTargetWeeks] = useState(4);

  const fetchPlan = async () => {
    try {
      const res = await fetch('/api/study-plan');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.plan) {
          setPlan(data.plan);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const handleToggleTaskStatus = async (task: any, newStatus: string) => {
    try {
      if (newStatus === 'COMPLETED') {
        confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 } });
      }

      const res = await fetch(`/api/study-plan/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setPlan((prev: any) => ({
          ...prev,
          tasks: prev.tasks.map((t: any) => (t.id === task.id ? { ...t, status: newStatus } : t)),
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRateDifficulty = async (task: any, rating: number) => {
    try {
      await fetch(`/api/study-plan/tasks/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ difficultyRating: rating }),
      });
      setPlan((prev: any) => ({
        ...prev,
        tasks: prev.tasks.map((t: any) => (t.id === task.id ? { ...t, difficultyRating: rating } : t)),
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    try {
      const res = await fetch('/api/study-plan/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetRole, targetCompany, weeklyHours, targetWeeks }),
      });

      const data = await res.json();
      if (data.success && data.plan) {
        setPlan(data.plan);
        setShowGenModal(false);
        confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-800" />
        <div className="h-96 rounded-2xl bg-slate-800/60" />
      </div>
    );
  }

  // Group tasks by weekNumber
  const weeksMap: Record<number, any[]> = {};
  plan?.tasks?.forEach((t: any) => {
    if (!weeksMap[t.weekNumber]) weeksMap[t.weekNumber] = [];
    weeksMap[t.weekNumber].push(t);
  });

  const totalTasks = plan?.tasks?.length || 0;
  const completedTasks = plan?.tasks?.filter((t: any) => t.status === 'COMPLETED').length || 0;
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'DSA':
        return <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded text-[10px] font-bold">DSA Problem Solving</span>;
      case 'DEV':
        return <span className="bg-blue-500/10 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded text-[10px] font-bold">Practical Dev</span>;
      case 'CS_FUNDAMENTALS':
        return <span className="bg-purple-500/10 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded text-[10px] font-bold">CS Fundamentals</span>;
      case 'INTERVIEW':
        return <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded text-[10px] font-bold">Mock Interview</span>;
      case 'RESUME':
        return <span className="bg-pink-500/10 text-pink-400 border border-pink-500/30 px-2 py-0.5 rounded text-[10px] font-bold">Resume Refinement</span>;
      default:
        return <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded text-[10px] font-bold">{cat}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Personalized Study Roadmap
            <span className="rounded-full bg-pink-500/10 border border-pink-500/30 px-3 py-0.5 text-xs font-semibold text-pink-400">
              Adaptive Schedule
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Tailored weekly milestones across DSA, Dev projects, CS fundamentals, and Mock interviews
          </p>
        </div>

        <button
          onClick={() => setShowGenModal(true)}
          className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:opacity-95 transition-all"
        >
          <Sparkles className="h-4 w-4" /> Recalibrate Roadmap
        </button>
      </div>

      {/* Plan Header Card */}
      {plan ? (
        <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-tr from-blue-950/40 via-slate-900 to-[#0c1222] p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Active Curriculum</span>
              <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                {plan.targetRole} Roadmap ({plan.targetCompany || 'Top Tech'})
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Target Commitment: {plan.weeklyHours} hours/week • Completion Rate: {progressPct}% ({completedTasks}/{totalTasks} tasks)
              </p>
            </div>

            <div className="w-48 space-y-1 text-right">
              <div className="flex justify-between text-xs font-bold text-white">
                <span>Overall Progress</span>
                <span className="text-blue-400">{progressPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-12 text-center text-slate-400">
          <Calendar className="h-12 w-12 text-slate-600 mb-3 mx-auto" />
          <h3 className="text-base font-bold text-white">No Active Roadmap Found</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">Generate your first personalized preparation schedule.</p>
          <button
            onClick={() => setShowGenModal(true)}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
          >
            Generate Study Plan
          </button>
        </div>
      )}

      {/* Week by Week Task Schedule */}
      {plan && (
        <div className="space-y-6">
          {Object.entries(weeksMap).map(([weekNum, tasks]) => (
            <div
              key={weekNum}
              className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600/20 text-xs font-bold text-blue-400 border border-blue-500/30">
                    W{weekNum}
                  </span>
                  <h3 className="text-sm font-bold text-white">
                    Week {weekNum} Milestones
                  </h3>
                </div>
                <span className="text-xs text-slate-400">
                  {tasks.filter((t) => t.status === 'COMPLETED').length} / {tasks.length} Completed
                </span>
              </div>

              <div className="space-y-3">
                {tasks.map((task: any) => {
                  const isDone = task.status === 'COMPLETED';
                  const isSkipped = task.status === 'SKIPPED';

                  return (
                    <div
                      key={task.id}
                      className={cn(
                        'rounded-xl border p-4 transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4',
                        isDone
                          ? 'border-emerald-500/20 bg-emerald-950/10 text-slate-400'
                          : isSkipped
                          ? 'border-slate-800 bg-slate-900/30 text-slate-500 opacity-60'
                          : 'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-700'
                      )}
                    >
                      <div className="flex items-start gap-3 flex-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => handleToggleTaskStatus(task, isDone ? 'PENDING' : 'COMPLETED')}
                          className="mt-0.5 shrink-0 text-slate-400 hover:text-emerald-400 transition-colors"
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                          ) : (
                            <Circle className="h-5 w-5 text-slate-600" />
                          )}
                        </button>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            {getCategoryBadge(task.category)}
                            <h4
                              className={cn(
                                'text-xs sm:text-sm font-bold text-white',
                                isDone && 'line-through text-slate-500'
                              )}
                            >
                              {task.title}
                            </h4>
                          </div>
                          {task.description && (
                            <p className="text-xs text-slate-400 leading-relaxed">
                              {task.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Difficulty Star Rating & Quick Actions */}
                      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                        <div className="flex items-center gap-1" title="Rate Difficulty (1-5)">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => handleRateDifficulty(task, star)}
                              className="p-0.5 text-slate-600 hover:text-amber-400 transition-colors"
                            >
                              <Star
                                className={cn(
                                  'h-3.5 w-3.5',
                                  task.difficultyRating && task.difficultyRating >= star
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-slate-600'
                                )}
                              />
                            </button>
                          ))}
                        </div>

                        <select
                          value={task.status}
                          onChange={(e) => handleToggleTaskStatus(task, e.target.value)}
                          className="rounded-lg border border-slate-700 bg-slate-950 px-2 py-1 text-[11px] text-slate-300 focus:outline-none"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="SKIPPED">Skip</option>
                        </select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recalibrate / Generate Plan Modal */}
      {showGenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0c1222] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-400" />
                Adaptive Roadmap Generator
              </h3>
              <button
                onClick={() => setShowGenModal(false)}
                className="text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleGenerateRoadmap} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Role</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="Backend Developer">Backend Developer</option>
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="Frontend Developer">Frontend Developer</option>
                  <option value="Software Engineer">Software Engineer (General SDE)</option>
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="ML Engineer">ML Engineer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Companies</label>
                <input
                  type="text"
                  value={targetCompany}
                  onChange={(e) => setTargetCompany(e.target.value)}
                  placeholder="e.g. Google, Amazon, Microsoft, TCS"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Weekly Study Hours</label>
                  <input
                    type="number"
                    min={5}
                    max={50}
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(parseInt(e.target.value) || 15)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Target Timeline</label>
                  <select
                    value={targetWeeks}
                    onChange={(e) => setTargetWeeks(parseInt(e.target.value))}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value={2}>2 Weeks (Sprint)</option>
                    <option value={4}>4 Weeks (Standard)</option>
                    <option value={8}>8 Weeks (Comprehensive)</option>
                    <option value={12}>12 Weeks (Full Term)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowGenModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-blue-500 disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> Generate Roadmap
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
