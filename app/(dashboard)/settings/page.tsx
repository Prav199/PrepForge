'use client';

import React, { useState } from 'react';
import {
  Settings,
  Sliders,
  Bell,
  Cpu,
  ShieldCheck,
  Save,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function SettingsPage() {
  const [dsaWeight, setDsaWeight] = useState(25);
  const [techWeight, setTechWeight] = useState(20);
  const [resumeWeight, setResumeWeight] = useState(15);
  const [projectsWeight, setProjectsWeight] = useState(15);
  const [interviewWeight, setInterviewWeight] = useState(15);
  const [consistencyWeight, setConsistencyWeight] = useState(5);
  const [jobMatchWeight, setJobMatchWeight] = useState(5);

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [dsaReminders, setDsaReminders] = useState(true);
  const [interviewReminders, setInterviewReminders] = useState(true);

  const [saved, setSaved] = useState(false);

  const totalWeights =
    dsaWeight +
    techWeight +
    resumeWeight +
    projectsWeight +
    interviewWeight +
    consistencyWeight +
    jobMatchWeight;

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalWeights !== 100) {
      alert(`Weights must sum to exactly 100%. Currently: ${totalWeights}%`);
      return;
    }
    setSaved(true);
    confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Settings & Scoring Weights
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Configure transparent readiness calculation weights, AI providers, and notification alerts
          </p>
        </div>

        {saved && (
          <span className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3.5 py-1.5 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Preferences Saved
          </span>
        )}
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Placement Readiness Weight Sliders Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-5 w-5 text-blue-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Placement Readiness Weight Calibration
              </h3>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                totalWeights === 100
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
              }`}
            >
              Sum: {totalWeights}% / 100%
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Customize the deterministic formula weights according to your university placement criteria or hiring preference.
          </p>

          <div className="space-y-4 pt-2 text-xs">
            {/* DSA Weight */}
            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">DSA Problem Solving Weight</span>
                <span className="text-blue-400">{dsaWeight}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                value={dsaWeight}
                onChange={(e) => setDsaWeight(parseInt(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            {/* Technical Skills */}
            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">Technical Skills & Proficiencies</span>
                <span className="text-blue-400">{techWeight}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={50}
                value={techWeight}
                onChange={(e) => setTechWeight(parseInt(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            {/* Resume Weight */}
            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">Resume & ATS Compatibility</span>
                <span className="text-blue-400">{resumeWeight}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                value={resumeWeight}
                onChange={(e) => setResumeWeight(parseInt(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            {/* Projects */}
            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">Projects & Experience</span>
                <span className="text-blue-400">{projectsWeight}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                value={projectsWeight}
                onChange={(e) => setProjectsWeight(parseInt(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            {/* Interview */}
            <div className="space-y-1">
              <div className="flex justify-between font-semibold">
                <span className="text-slate-300">Mock Interview Performance</span>
                <span className="text-blue-400">{interviewWeight}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={40}
                value={interviewWeight}
                onChange={(e) => setInterviewWeight(parseInt(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>
          </div>
        </div>

        {/* AI Engine & Provider Status */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 sm:p-8 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Cpu className="h-5 w-5 text-purple-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Provider Runtime</h3>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-300 font-semibold">Current Active AI Mode:</span>
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-0.5 text-[11px] font-bold text-emerald-400">
                Deterministic Heuristic Engine + LLM Provider Layer
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              PrepAI seamlessly operates 100% offline with its built-in heuristic AI engine and automatically activates live OpenAI GPT-4o / Google Gemini when API keys are configured in your <code className="text-blue-400">.env</code> file.
            </p>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 sm:p-8 shadow-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Bell className="h-5 w-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Notification Preferences</h3>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={dsaReminders}
                onChange={(e) => setDsaReminders(e.target.checked)}
                className="rounded accent-blue-500 h-4 w-4"
              />
              <span className="text-slate-300">Daily DSA revision and streak retention alerts</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={interviewReminders}
                onChange={(e) => setInterviewReminders(e.target.checked)}
                className="rounded accent-blue-500 h-4 w-4"
              />
              <span className="text-slate-300">Upcoming interview date countdown notifications</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="rounded accent-blue-500 h-4 w-4"
              />
              <span className="text-slate-300">Weekly placement readiness report digest</span>
            </label>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-8 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/25 hover:bg-blue-500 transition-all"
          >
            <Save className="h-4 w-4" /> Save All Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
