'use client';

import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Users,
  Code2,
  Briefcase,
  Mic,
  Search,
  Plus,
  CheckCircle2,
  TrendingUp,
  Building2,
  Layers,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'USERS' | 'ANALYTICS' | 'CONTENT'>('ANALYTICS');

  // New Content Form State
  const [contentType, setContentType] = useState<'dsa' | 'job' | 'company'>('dsa');
  const [dsaForm, setDsaForm] = useState({
    title: '',
    difficulty: 'Medium',
    topic: 'Arrays',
    platform: 'LeetCode',
    url: '',
    description: '',
    hints: ['Hint 1: Consider auxiliary memory', 'Hint 2: Use a Hash Map'],
  });

  const fetchData = async () => {
    try {
      const [usersRes, statsRes] = await Promise.all([
        fetch(`/api/admin/users?search=${encodeURIComponent(searchQuery)}`),
        fetch('/api/admin/analytics'),
      ]);

      if (usersRes.ok) {
        const uJson = await usersRes.json();
        setUsers(uJson.users || []);
      }
      if (statsRes.ok) {
        const sJson = await statsRes.json();
        setStats(sJson.stats);
      }
    } catch (err) {
      console.error('Admin fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchQuery]);

  const handleToggleRole = async (userId: string, currentRole: string) => {
    const nextRole = currentRole === 'ADMIN' ? 'STUDENT' : 'ADMIN';
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: nextRole }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: nextRole } : u))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateContent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentType,
          data: dsaForm,
        }),
      });

      if (res.ok) {
        alert('Content successfully created and published to students!');
        setDsaForm({
          title: '',
          difficulty: 'Medium',
          topic: 'Arrays',
          platform: 'LeetCode',
          url: '',
          description: '',
          hints: ['Hint 1', 'Hint 2'],
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading && !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-800" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-800/60" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Admin Management Portal
            <span className="rounded-full bg-rose-500/10 border border-rose-500/30 px-3 py-0.5 text-xs font-semibold text-rose-400">
              Platform Controls
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Platform-wide student analytics, user directory role management, and curriculum publishing
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex rounded-xl bg-slate-900/80 p-1.5 border border-slate-800 text-xs font-bold">
          <button
            onClick={() => setActiveTab('ANALYTICS')}
            className={cn(
              'rounded-lg px-3 py-1.5 transition-all',
              activeTab === 'ANALYTICS' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            )}
          >
            Platform Stats
          </button>
          <button
            onClick={() => setActiveTab('USERS')}
            className={cn(
              'rounded-lg px-3 py-1.5 transition-all',
              activeTab === 'USERS' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            )}
          >
            User Directory ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('CONTENT')}
            className={cn(
              'rounded-lg px-3 py-1.5 transition-all',
              activeTab === 'CONTENT' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            )}
          >
            Publish Content
          </button>
        </div>
      </div>

      {activeTab === 'ANALYTICS' && (
        <div className="space-y-6">
          {/* Top 4 KPI Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Registered</span>
              <p className="text-3xl font-black text-white mt-1">{stats?.totalUsers || 2}</p>
              <span className="text-[10px] text-blue-400 font-semibold">{stats?.studentCount || 1} Students</span>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-[#0c1222] p-5">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Problems Solved</span>
              <p className="text-3xl font-black text-white mt-1">{stats?.totalProblemsSolved || 68}</p>
              <span className="text-[10px] text-emerald-400">across 15 categories</span>
            </div>

            <div className="rounded-2xl border border-purple-500/30 bg-[#0c1222] p-5">
              <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Mock Interviews</span>
              <p className="text-3xl font-black text-white mt-1">{stats?.totalMockInterviews || 3}</p>
              <span className="text-[10px] text-purple-400">simulations conducted</span>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-[#0c1222] p-5">
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Applications</span>
              <p className="text-3xl font-black text-white mt-1">{stats?.totalApplications || 5}</p>
              <span className="text-[10px] text-amber-400">tracked in Kanban</span>
            </div>
          </div>

          {/* Popular Roles & Skills Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Most In-Demand Skills on Platform
              </h3>
              <div className="space-y-2">
                {stats?.popularSkills?.map((s: any, i: number) => (
                  <div key={i} className="flex items-center justify-between rounded-xl bg-slate-900/60 p-3 border border-slate-800 text-xs">
                    <span className="font-semibold text-white">{s.skill}</span>
                    <span className="text-blue-400 font-bold">{s.count} students tracking</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Target Roles Distribution
              </h3>
              <div className="space-y-2">
                {stats?.popularRoles?.map((r: any, i: number) => (
                  <div key={i} className="flex items-center justify-between rounded-xl bg-slate-900/60 p-3 border border-slate-800 text-xs">
                    <span className="font-semibold text-white">{r.role}</span>
                    <span className="text-purple-400 font-bold">{r.count} target candidates</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'USERS' && (
        <div className="space-y-4">
          {/* Search Box */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users by name, email, or college..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Users Table */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1222] shadow-xl overflow-hidden">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="border-b border-slate-800 bg-slate-900/80 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">College / Degree</th>
                  <th className="px-5 py-3.5">Role</th>
                  <th className="px-5 py-3.5">Target Role</th>
                  <th className="px-5 py-3.5">DSA Solved</th>
                  <th className="px-5 py-3.5 text-right">Toggle Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-900/40">
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-white">{u.name}</div>
                      <div className="text-[10px] text-slate-500">{u.email}</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div>{u.college || 'N/A'}</div>
                      <div className="text-[10px] text-slate-500">{u.degree} ({u.gradYear})</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={cn(
                          'rounded-full px-2.5 py-0.5 text-[10px] font-bold border',
                          u.role === 'ADMIN'
                            ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                            : 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                        )}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">{u.profile?.targetRole || 'Software Engineer'}</td>
                    <td className="px-5 py-3.5 font-bold text-emerald-400">{u._count?.dsaProgress || 0}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleToggleRole(u.id, u.role)}
                        className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-semibold text-slate-300 hover:bg-slate-800"
                      >
                        Switch to {u.role === 'ADMIN' ? 'STUDENT' : 'ADMIN'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'CONTENT' && (
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 sm:p-8 shadow-xl max-w-2xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-blue-400" />
              Publish New DSA Problem
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Add curated problem sets directly to the student question bank</p>
          </div>

          <form onSubmit={handleCreateContent} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Problem Title *</label>
              <input
                type="text"
                required
                value={dsaForm.title}
                onChange={(e) => setDsaForm({ ...dsaForm, title: e.target.value })}
                placeholder="e.g. Trapping Rain Water"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Topic Category</label>
                <select
                  value={dsaForm.topic}
                  onChange={(e) => setDsaForm({ ...dsaForm, topic: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
                >
                  <option value="Arrays">Arrays</option>
                  <option value="Strings">Strings</option>
                  <option value="Linked Lists">Linked Lists</option>
                  <option value="Trees">Trees</option>
                  <option value="Graphs">Graphs</option>
                  <option value="Dynamic Programming">Dynamic Programming</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Difficulty</label>
                <select
                  value={dsaForm.difficulty}
                  onChange={(e) => setDsaForm({ ...dsaForm, difficulty: e.target.value })}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Problem Description</label>
              <textarea
                rows={4}
                required
                value={dsaForm.description}
                onChange={(e) => setDsaForm({ ...dsaForm, description: e.target.value })}
                placeholder="Enter description, inputs, and constraints..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none font-mono"
              />
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-800">
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-6 py-2.5 font-bold text-white shadow-md hover:bg-blue-500"
              >
                Publish Problem
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
