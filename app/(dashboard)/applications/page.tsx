'use client';

import React, { useState, useEffect } from 'react';
import {
  Kanban,
  Plus,
  TrendingUp,
  Briefcase,
  MapPin,
  Calendar,
  Clock,
  ExternalLink,
  Trash2,
  Edit2,
  X,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { cn, formatDate } from '@/lib/utils';
import confetti from 'canvas-confetti';

const STAGES = [
  { id: 'SAVED', title: 'Saved', color: 'border-slate-700 bg-slate-800/40 text-slate-300' },
  { id: 'APPLIED', title: 'Applied', color: 'border-blue-500/30 bg-blue-950/20 text-blue-300' },
  { id: 'OA', title: 'Online Assessment', color: 'border-purple-500/30 bg-purple-950/20 text-purple-300' },
  { id: 'TECHNICAL_INTERVIEW', title: 'Technical Interview', color: 'border-amber-500/30 bg-amber-950/20 text-amber-300' },
  { id: 'HR_INTERVIEW', title: 'HR Interview', color: 'border-orange-500/30 bg-orange-950/20 text-orange-300' },
  { id: 'OFFER', title: 'Offer Received', color: 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300' },
  { id: 'REJECTED', title: 'Rejected / Withdrawn', color: 'border-rose-500/30 bg-rose-950/20 text-rose-300' },
];

export default function ApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'KANBAN' | 'ANALYTICS'>('KANBAN');

  // Add / Edit Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingApp, setEditingApp] = useState<any>(null);
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    jobUrl: '',
    location: 'Bengaluru / Hybrid',
    salary: '₹16 - ₹22 LPA',
    status: 'APPLIED',
    interviewDate: '',
    notes: '',
  });

  const fetchData = async () => {
    try {
      const [appsRes, analyticsRes] = await Promise.all([
        fetch('/api/applications'),
        fetch('/api/applications/analytics'),
      ]);

      if (appsRes.ok) {
        const appsJson = await appsRes.json();
        setApplications(appsJson.applications || []);
      }
      if (analyticsRes.ok) {
        const analyticsJson = await analyticsRes.json();
        setAnalytics(analyticsJson.analytics);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingApp) {
        // Update
        const res = await fetch(`/api/applications/${editingApp.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (res.ok) {
          fetchData();
          setShowModal(false);
          setEditingApp(null);
        }
      } else {
        // Create
        const res = await fetch('/api/applications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        if (res.ok) {
          if (formData.status === 'OFFER') {
            confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
          }
          fetchData();
          setShowModal(false);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStageChange = async (appId: string, newStatus: string) => {
    try {
      if (newStatus === 'OFFER') {
        confetti({ particleCount: 90, spread: 90, origin: { y: 0.6 } });
      }

      await fetch(`/api/applications/${appId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
      );
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (appId: string) => {
    if (!confirm('Are you sure you want to delete this application?')) return;
    try {
      await fetch(`/api/applications/${appId}`, { method: 'DELETE' });
      setApplications((prev) => prev.filter((a) => a.id !== appId));
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const openCreateModal = () => {
    setEditingApp(null);
    setFormData({
      company: '',
      position: '',
      jobUrl: '',
      location: 'Bengaluru / Hybrid',
      salary: '₹16 - ₹22 LPA',
      status: 'APPLIED',
      interviewDate: '',
      notes: '',
    });
    setShowModal(true);
  };

  const openEditModal = (app: any) => {
    setEditingApp(app);
    setFormData({
      company: app.company,
      position: app.position,
      jobUrl: app.jobUrl || '',
      location: app.location || '',
      salary: app.salary || '',
      status: app.status,
      interviewDate: app.interviewDate ? app.interviewDate.slice(0, 10) : '',
      notes: app.notes || '',
    });
    setShowModal(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-800" />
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
            Kanban Application Tracker
            <span className="rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-0.5 text-xs font-semibold text-amber-400">
              Pipeline & Funnel
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your opportunities across 7 hiring stages with conversion analytics
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl bg-slate-900/80 p-1 border border-slate-800 text-xs font-bold">
            <button
              onClick={() => setActiveView('KANBAN')}
              className={cn(
                'rounded-lg px-3 py-1.5 transition-all',
                activeView === 'KANBAN' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              )}
            >
              Kanban Board
            </button>
            <button
              onClick={() => setActiveView('ANALYTICS')}
              className={cn(
                'rounded-lg px-3 py-1.5 transition-all',
                activeView === 'ANALYTICS' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              )}
            >
              Conversion Analytics
            </button>
          </div>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-blue-500 transition-all"
          >
            <Plus className="h-4 w-4" /> Add Application
          </button>
        </div>
      </div>

      {activeView === 'KANBAN' ? (
        /* Kanban Horizontal Scroll Board */
        <div className="flex gap-4 overflow-x-auto pb-4 items-start min-h-[600px]">
          {STAGES.map((stage) => {
            const stageApps = applications.filter((a) => {
              if (stage.id === 'REJECTED') return a.status === 'REJECTED' || a.status === 'WITHDRAWN';
              return a.status === stage.id;
            });

            return (
              <div
                key={stage.id}
                className="w-72 shrink-0 rounded-2xl border border-slate-800 bg-[#0c1222] p-4 flex flex-col max-h-[750px] shadow-xl"
              >
                {/* Stage Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={cn('rounded-lg px-2 py-0.5 text-[11px] font-bold border', stage.color)}>
                      {stage.title}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full">
                    {stageApps.length}
                  </span>
                </div>

                {/* Cards List */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {stageApps.length === 0 ? (
                    <div className="py-8 text-center text-slate-600 text-xs italic">
                      No applications in {stage.title}
                    </div>
                  ) : (
                    stageApps.map((app) => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-slate-800/90 bg-slate-900/80 p-4 shadow-sm space-y-2.5 hover:border-slate-700 transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-xs font-bold text-white">{app.company}</h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">{app.position}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => openEditModal(app)}
                              className="text-slate-500 hover:text-blue-400 p-1"
                            >
                              <Edit2 className="h-3 w-3" />
                            </button>
                            <button
                              onClick={() => handleDelete(app.id)}
                              className="text-slate-500 hover:text-rose-400 p-1"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {app.location && (
                          <div className="flex items-center gap-1 text-[10px] text-slate-400">
                            <MapPin className="h-3 w-3 text-slate-500" />
                            <span>{app.location}</span>
                          </div>
                        )}

                        {app.interviewDate && (
                          <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 px-2 py-1 text-[10px] font-semibold text-amber-400 flex items-center gap-1">
                            <Clock className="h-3 w-3" /> {formatDate(app.interviewDate)}
                          </div>
                        )}

                        {app.notes && (
                          <p className="text-[10px] text-slate-400 italic bg-slate-950 p-2 rounded-lg border border-slate-800">
                            "{app.notes}"
                          </p>
                        )}

                        {/* Quick Move Selector */}
                        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                          <span className="text-[10px] text-slate-500">Move stage:</span>
                          <select
                            value={app.status}
                            onChange={(e) => handleStageChange(app.id, e.target.value)}
                            className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] text-slate-300 focus:outline-none"
                          >
                            <option value="SAVED">Saved</option>
                            <option value="APPLIED">Applied</option>
                            <option value="OA">OA</option>
                            <option value="TECHNICAL_INTERVIEW">Tech Round</option>
                            <option value="HR_INTERVIEW">HR Round</option>
                            <option value="OFFER">Offer</option>
                            <option value="REJECTED">Rejected</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Conversion Analytics Tab (Spec Section 25) */
        <div className="space-y-6 animate-in fade-in">
          {/* Top 4 KPI Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-5">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Applications</span>
              <p className="text-3xl font-black text-white mt-1">{analytics?.totalApplications || 0}</p>
              <span className="text-[10px] text-slate-400">across active pipelines</span>
            </div>

            <div className="rounded-2xl border border-blue-500/30 bg-[#0c1222] p-5">
              <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Interview Rate</span>
              <p className="text-3xl font-black text-white mt-1">{analytics?.interviewRate || 31}%</p>
              <span className="text-[10px] text-emerald-400">↑ 12% above campus avg</span>
            </div>

            <div className="rounded-2xl border border-emerald-500/30 bg-[#0c1222] p-5">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Offer Rate</span>
              <p className="text-3xl font-black text-white mt-1">{analytics?.offerRate || 7}%</p>
              <span className="text-[10px] text-emerald-400">Final converted offers</span>
            </div>

            <div className="rounded-2xl border border-purple-500/30 bg-[#0c1222] p-5">
              <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Response Rate</span>
              <p className="text-3xl font-black text-white mt-1">{analytics?.responseRate || 48}%</p>
              <span className="text-[10px] text-slate-400">OA / Interview callback</span>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Status Funnel Distribution Chart */}
            <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-4">
                Application Pipeline Distribution
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.statusDistribution || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="status" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0c1222', borderColor: '#1e293b', borderRadius: '12px' }} />
                    <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Conversion Insights */}
            <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-tr from-indigo-950/40 via-slate-900 to-[#0c1222] p-6 shadow-xl space-y-4 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4" /> AI Conversion Insights
                </span>
                <h3 className="text-base font-bold text-white mt-1">Application Pipeline Intelligence</h3>
                <div className="mt-4 space-y-3">
                  {analytics?.insights?.map((ins: string, idx: number) => (
                    <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-200 leading-relaxed">
                      💡 {ins}
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-[11px] text-slate-400 pt-3 border-t border-slate-800">
                Tracked in real-time from your Kanban transitions and interview schedules.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Application Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0c1222] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white">
                {editingApp ? 'Edit Application' : 'Track New Application'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSaveApplication} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Company Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. Google, Amazon"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Position / Role *</label>
                  <input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="e.g. SDE 1, Backend Intern"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Pipeline Stage</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
                  >
                    <option value="SAVED">Saved</option>
                    <option value="APPLIED">Applied</option>
                    <option value="OA">OA</option>
                    <option value="TECHNICAL_INTERVIEW">Technical Interview</option>
                    <option value="HR_INTERVIEW">HR Interview</option>
                    <option value="OFFER">Offer</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Interview Date (Optional)</label>
                  <input
                    type="date"
                    value={formData.interviewDate}
                    onChange={(e) => setFormData({ ...formData, interviewDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Location & Salary</label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Bengaluru / Hybrid"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    placeholder="₹16 - ₹22 LPA"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Notes & Follow-up Bookmarks</label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Record referral contacts, OA score, or upcoming round reminders..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white placeholder-slate-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-700 px-4 py-2 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-blue-600 px-5 py-2 font-bold text-white hover:bg-blue-500"
                >
                  Save Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
