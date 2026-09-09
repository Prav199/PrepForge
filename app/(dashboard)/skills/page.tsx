'use client';

import React, { useState, useEffect } from 'react';
import {
  Layers,
  Sparkles,
  Plus,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Target,
  Clock,
  BookOpen,
} from 'lucide-react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { cn } from '@/lib/utils';

export default function SkillsPage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSkill, setNewSkill] = useState({
    name: '',
    category: 'Languages',
    proficiency: 'Intermediate',
    verified: false,
  });

  const fetchSkills = async () => {
    try {
      const res = await fetch('/api/skills');
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setData(json);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;

    try {
      const res = await fetch('/api/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSkill),
      });

      if (res.ok) {
        fetchSkills();
        setShowAddModal(false);
        setNewSkill({ name: '', category: 'Languages', proficiency: 'Intermediate', verified: false });
      }
    } catch (err) {
      console.error(err);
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

  const radarData = [
    { subject: 'DSA & Algorithms', student: 80, required: 85, fullMark: 100 },
    { subject: 'Node.js & Runtime', student: 90, required: 85, fullMark: 100 },
    { subject: 'PostgreSQL & SQL', student: 70, required: 80, fullMark: 100 },
    { subject: 'System Design', student: 40, required: 75, fullMark: 100 },
    { subject: 'Docker & Cloud', student: 30, required: 70, fullMark: 100 },
    { subject: 'Redis Caching', student: 35, required: 65, fullMark: 100 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Skill Gap Matrix
            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-0.5 text-xs font-semibold text-blue-400">
              Gap Priority Engine
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Target Role Benchmark: <strong className="text-white">{data?.targetRole || 'Backend Developer'}</strong> • Role Match: <strong className="text-emerald-400">{data?.matchScore || 78}%</strong>
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-blue-500 transition-all"
        >
          <Plus className="h-4 w-4" /> Add Verified Skill
        </button>
      </div>

      {/* Top Grid: Radar Chart + Target Role Match Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar Chart */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl lg:col-span-2 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-400" />
              Competency Radar (Student vs Industry Target)
            </h3>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-blue-400">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> My Profile
              </span>
              <span className="flex items-center gap-1.5 text-purple-400">
                <span className="h-2.5 w-2.5 rounded-full bg-purple-500" /> Target Role
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" stroke="#94a3b8" fontSize={11} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar name="My Profile" dataKey="student" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.4} />
                <Radar name="Target Benchmark" dataKey="required" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Actionable Strategy Card */}
        <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-tr from-indigo-950/40 via-slate-900 to-[#0c1222] p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" /> AI Strategy Insight
            </span>
            <h4 className="text-lg font-bold text-white">Gap Prioritization Formula</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Gaps are prioritized deterministically using:
              <br />
              <code className="text-[11px] font-mono text-indigo-300 bg-slate-900 px-2 py-1 rounded block my-2">
                Importance + Current Weakness + Job Frequency + Learning Effort
              </code>
              System Design and Cloud Deployment will give you the highest placement return on time invested.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-800">
            <span className="text-xs text-slate-400">Recommended Action:</span>
            <p className="text-xs font-semibold text-emerald-400 mt-1">
              {data?.recommendedAction}
            </p>
          </div>
        </div>
      </div>

      {/* Prioritized Gaps Breakdown Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1222] shadow-xl overflow-hidden">
        <div className="border-b border-slate-800 bg-slate-900/80 px-6 py-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Prioritized Skill Gaps & Action Items
          </h3>
        </div>

        <div className="divide-y divide-slate-800/60">
          {data?.skillGaps?.map((gap: any, idx: number) => (
            <div key={idx} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-900/30 transition-colors">
              <div className="space-y-1 max-w-xl">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{gap.skill}</span>
                  <span className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold border',
                    gap.importance === 'High'
                      ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  )}>
                    {gap.importance} Priority
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{gap.recommendedAction}</p>
              </div>

              <div className="flex items-center gap-6 shrink-0 text-xs">
                <div>
                  <span className="text-slate-500 block text-[10px]">Estimated Effort</span>
                  <span className="font-semibold text-slate-300 flex items-center gap-1">
                    <Clock className="h-3 w-3 text-blue-400" /> {gap.learningEffort}
                  </span>
                </div>

                <div className="w-28 space-y-1">
                  <div className="flex justify-between text-[11px] font-bold">
                    <span className="text-slate-400">{gap.studentLevel}%</span>
                    <span className="text-purple-400">{gap.requiredLevel}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500"
                      style={{ width: `${gap.studentLevel}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Skill Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0c1222] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white">Add Skill to Profile</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddSkill} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Skill Name</label>
                <input
                  type="text"
                  required
                  value={newSkill.name}
                  onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                  placeholder="e.g. Redis, Kafka, Kubernetes, Go"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                <select
                  value={newSkill.category}
                  onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="Languages">Languages</option>
                  <option value="Frameworks">Frameworks</option>
                  <option value="Databases">Databases</option>
                  <option value="Cloud">Cloud & DevOps</option>
                  <option value="Core CS">Core CS & System Design</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Proficiency</label>
                <select
                  value={newSkill.proficiency}
                  onChange={(e) => setNewSkill({ ...newSkill, proficiency: e.target.value as any })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  Save Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
