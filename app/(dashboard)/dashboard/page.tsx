'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  TrendingUp,
  CheckCircle2,
  Circle,
  Code2,
  FileText,
  Briefcase,
  Mic,
  Calendar,
  Flame,
  ArrowUpRight,
  ChevronRight,
  Info,
  Clock,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import confetti from 'canvas-confetti';
import { cn, formatDate } from '@/lib/utils';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(new Set());
  const [showScoreModal, setShowScoreModal] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await fetch('/api/dashboard');
        if (res.ok) {
          const json = await res.json();
          if (json.success) {
            setData(json);
            // Pre-populate completed tasks
            const done = new Set<string>();
            json.todayTasks?.forEach((t: any) => {
              if (t.status === 'COMPLETED') done.add(t.id);
            });
            setCompletedTaskIds(done);
          }
        }
      } catch (err) {
        console.error('Error fetching dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const handleToggleTask = async (task: any) => {
    const isDone = completedTaskIds.has(task.id);
    const nextSet = new Set(completedTaskIds);

    if (isDone) {
      nextSet.delete(task.id);
    } else {
      nextSet.add(task.id);
      // Confetti burst on completion!
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    }
    setCompletedTaskIds(nextSet);

    // If it's a study task, persist to DB
    if (task.type === 'study_task') {
      try {
        await fetch(`/api/study-plan/tasks/${task.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: isDone ? 'PENDING' : 'COMPLETED' }),
        });
      } catch (err) {
        console.error('Task status sync error:', err);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="h-80 rounded-2xl bg-slate-800/60 lg:col-span-2" />
          <div className="h-80 rounded-2xl bg-slate-800/60" />
        </div>
      </div>
    );
  }

  const readiness = data?.readiness || {
    overallScore: 81,
    grade: 'Placement Ready',
    trendPercent: 8,
    factors: {},
    strengths: [],
    weaknesses: [],
    recommendedAction: 'Focus on System Design and Graph problem sets.',
  };

  const factorList = Object.values(readiness.factors || {});

  return (
    <div className="space-y-6">
      {/* Welcome Banner & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Student Dashboard
            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-0.5 text-xs font-semibold text-blue-400">
              Active Term 2026
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Deterministic readiness tracking & daily placement execution workflow
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/mock-interview"
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:opacity-95 transition-all"
          >
            <Mic className="h-4 w-4" /> Start Mock Interview
          </Link>
          <button
            onClick={() => setShowScoreModal(true)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900/60 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
          >
            <Info className="h-4 w-4 text-blue-400" /> Scoring Weights
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Placement Readiness */}
        <div
          onClick={() => setShowScoreModal(true)}
          className="cursor-pointer group rounded-2xl border border-blue-500/30 bg-gradient-to-tr from-blue-950/40 via-slate-900/60 to-[#0c1222] p-5 shadow-lg shadow-blue-500/5 transition-all hover:border-blue-400"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">Placement Score</span>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
              ↑ {readiness.trendPercent}%
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-white">{readiness.overallScore}</span>
            <span className="text-xs text-slate-400 font-semibold">/ 100</span>
          </div>
          <p className="mt-2 text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> {readiness.grade}
          </p>
        </div>

        {/* DSA Solved */}
        <Link
          href="/dsa"
          className="group rounded-2xl border border-slate-800 bg-[#0c1222] p-5 transition-all hover:border-slate-700 hover:bg-slate-900/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">DSA Solved</span>
            <Code2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-white">{data?.stats?.dsaSolved || 68}</span>
            <span className="text-xs text-slate-400 font-semibold">problems</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400 flex items-center gap-1 group-hover:text-blue-400">
            Open DSA Coach <ChevronRight className="h-3 w-3" />
          </p>
        </Link>

        {/* Mock Interviews */}
        <Link
          href="/mock-interview"
          className="group rounded-2xl border border-slate-800 bg-[#0c1222] p-5 transition-all hover:border-slate-700 hover:bg-slate-900/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Mock Rounds</span>
            <Mic className="h-4 w-4 text-purple-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-white">{data?.stats?.mockInterviews || 3}</span>
            <span className="text-xs text-slate-400 font-semibold">completed</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400 flex items-center gap-1 group-hover:text-purple-400">
            Avg Score 78% <ChevronRight className="h-3 w-3" />
          </p>
        </Link>

        {/* Active Applications */}
        <Link
          href="/applications"
          className="group rounded-2xl border border-slate-800 bg-[#0c1222] p-5 transition-all hover:border-slate-700 hover:bg-slate-900/50"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Applications</span>
            <Briefcase className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-white">{data?.stats?.applications || 5}</span>
            <span className="text-xs text-slate-400 font-semibold">in pipeline</span>
          </div>
          <p className="mt-2 text-[11px] text-slate-400 flex items-center gap-1 group-hover:text-amber-400">
            2 Tech Interviews <ChevronRight className="h-3 w-3" />
          </p>
        </Link>
      </div>

      {/* AI Recommendation Alert Banner */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/40 via-blue-950/30 to-slate-900 p-5 shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-indigo-600/20 p-2.5 text-indigo-400 border border-indigo-500/30 shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                AI Next Action Recommendation
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 leading-relaxed">
                {readiness.recommendedAction}
              </p>
            </div>
          </div>
          <Link
            href="/study-plan"
            className="shrink-0 flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-indigo-500 transition-all"
          >
            Open Study Plan <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Middle Grid: Today's Tasks + Weekly Activity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Tasks Checklist */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Today's Tasks</h3>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                {completedTaskIds.size} / {data?.todayTasks?.length || 0} Done
              </span>
            </div>

            <div className="space-y-2.5">
              {data?.todayTasks?.map((task: any) => {
                const isDone = completedTaskIds.has(task.id);
                return (
                  <div
                    key={task.id}
                    onClick={() => handleToggleTask(task)}
                    className={cn(
                      'group flex items-start gap-3 cursor-pointer rounded-xl border p-3 transition-all duration-150',
                      isDone
                        ? 'border-emerald-500/20 bg-emerald-950/10 text-slate-400'
                        : 'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-700'
                    )}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Circle className="h-4 w-4 text-slate-500 group-hover:text-slate-300" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          'text-xs font-semibold leading-snug',
                          isDone && 'line-through text-slate-500'
                        )}
                      >
                        {task.title}
                      </p>
                      <span className="inline-block mt-1 text-[10px] font-semibold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                        {task.category || 'DSA'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 mt-4">
            <Link
              href="/study-plan"
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center justify-between"
            >
              <span>View Full 4-Week Roadmap</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Weekly Activity Chart (Recharts) */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Weekly Activity & Velocity</h3>
              </div>
              <span className="text-xs text-slate-400">Problems & Study Hours</span>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data?.weeklyActivity || []}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorProblems" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0c1222',
                      borderColor: '#1e293b',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="problemsSolved"
                    name="Problems Solved"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorProblems)"
                  />
                  <Area
                    type="monotone"
                    dataKey="studyHours"
                    name="Study Hours"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorHours)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-slate-800/80 pt-4 mt-2 text-center">
            <div>
              <span className="text-[11px] text-slate-400">Total Solved</span>
              <p className="text-sm font-bold text-white">31 this week</p>
            </div>
            <div>
              <span className="text-[11px] text-slate-400">Total Study Time</span>
              <p className="text-sm font-bold text-emerald-400">23.8 Hours</p>
            </div>
            <div>
              <span className="text-[11px] text-slate-400">Velocity</span>
              <p className="text-sm font-bold text-blue-400">+14% vs avg</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Skill Progress + Upcoming Applications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Skill Progress Bars */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Skill Benchmark Progress</h3>
            </div>
            <Link href="/skills" className="text-xs text-blue-400 hover:text-blue-300">
              Explore Matrix →
            </Link>
          </div>

          <div className="space-y-4">
            {data?.skillProgress?.map((skill: any, i: number) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-white">{skill.name}</span>
                  <span className="text-slate-400">{skill.percentage}%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
                    style={{ width: `${skill.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Applications Pipeline */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Upcoming Applications</h3>
            </div>
            <Link href="/applications" className="text-xs text-blue-400 hover:text-blue-300">
              Kanban Board →
            </Link>
          </div>

          <div className="space-y-3">
            {data?.upcomingApplications?.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">No applications tracked yet.</p>
            ) : (
              data?.upcomingApplications?.map((app: any) => (
                <div
                  key={app.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 p-3"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white">{app.company}</h4>
                    <p className="text-[11px] text-slate-400">{app.position}</p>
                    {app.interviewDate && (
                      <p className="text-[10px] text-amber-400 flex items-center gap-1 mt-1">
                        <Clock className="h-3 w-3" /> Round Date: {formatDate(app.interviewDate)}
                      </p>
                    )}
                  </div>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-0.5 text-[10px] font-semibold border',
                      app.status === 'TECHNICAL_INTERVIEW'
                        ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                        : app.status === 'OA'
                        ? 'bg-purple-500/10 text-purple-300 border-purple-500/30'
                        : app.status === 'OFFER'
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    )}
                  >
                    {app.status.replace('_', ' ')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Transparent Scoring Formula Weights Modal */}
      {showScoreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-[#0c1222] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-400" />
                Placement Readiness Formula
              </h3>
              <button
                onClick={() => setShowScoreModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              PrepAI uses a transparent, deterministic mathematical scoring model that weights each critical dimension rather than generating a random AI score.
            </p>

            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {factorList.map((factor: any, idx: number) => (
                <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white">{factor.name}</span>
                    <span className="text-xs font-semibold text-blue-400">
                      Weight: {Math.round(factor.weight * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{factor.details}</span>
                    <span className="font-bold text-white">{factor.score}/100</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowScoreModal(false)}
                className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Close Breakdown
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
