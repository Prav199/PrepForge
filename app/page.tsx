'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Code2,
  FileText,
  Briefcase,
  Mic,
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  Zap,
  Users,
  Target,
} from 'lucide-react';

export default function LandingPage() {
  const [activeStep, setActiveStep] = useState(0);

  const pipelineSteps = [
    { step: 1, title: 'Create Profile', desc: 'Input academic details, CGPA, target roles, and company aspirations.' },
    { step: 2, title: 'Upload Resume', desc: 'AI scans PDF/DOCX across 8 dimensions & calculates ATS compatibility.' },
    { step: 3, title: 'Set Career Goal', desc: 'Select target domains from Backend, Frontend, Full Stack, or Data Science.' },
    { step: 4, title: 'Analyze Skill Gaps', desc: 'Identify critical missing competencies against industry benchmarks.' },
    { step: 5, title: 'Follow AI Roadmap', desc: 'Receive an adaptive week-by-week schedule tailored to your pace.' },
    { step: 6, title: 'Practice DSA & Mocks', desc: 'Solve topic-wise problems with a 5-tier AI Coach & simulated mock rounds.' },
    { step: 7, title: 'Track Progress', desc: 'Monitor your deterministic Placement Readiness Score & apply to matched jobs.' },
  ];

  const features = [
    {
      title: 'Deterministic Readiness Score',
      desc: 'No random AI guesses. A transparent 7-factor formula spanning DSA (25%), Tech Skills (20%), Resume (15%), Projects (15%), and Interview Performance.',
      icon: TrendingUp,
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: 'AI Resume Analyzer',
      desc: 'Instant 8-factor ATS scoring with concrete rewrite suggestions and automated Resume-to-Job matching.',
      icon: FileText,
      color: 'from-purple-500 to-indigo-500',
    },
    {
      title: 'DSA Progress Tracker & Coach',
      desc: '15+ categories with 5-tier progressive hint reveal (Hint 1 -> Hint 2 -> Approach -> Detailed Explanation -> Solution).',
      icon: Code2,
      color: 'from-emerald-500 to-teal-500',
    },
    {
      title: 'AI Mock Interview Simulator',
      desc: 'Interactive multi-turn technical & behavioral rounds with real-time feedback, follow-up questions, and comprehensive reports.',
      icon: Mic,
      color: 'from-amber-500 to-orange-500',
    },
    {
      title: 'Adaptive Study Roadmap',
      desc: 'Dynamic week-by-week tasks that adapt based on your completion velocity, weak areas, and target placement date.',
      icon: Calendar,
      color: 'from-pink-500 to-rose-500',
    },
    {
      title: 'Kanban Application Tracker',
      desc: 'Track opportunities from Saved to Offer with conversion funnel analytics, interview dates, and company prep guides.',
      icon: Briefcase,
      color: 'from-indigo-500 to-blue-500',
    },
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 selection:bg-blue-600 selection:text-white">
      {/* Top Navbar */}
      <nav className="fixed top-0 z-50 w-full border-b border-slate-800/80 bg-[#0c1222]/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md shadow-blue-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Prep<span className="text-blue-500">AI</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#readiness" className="hover:text-white transition-colors">Readiness Engine</a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/auth/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth/register"
              className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 hover:opacity-95 transition-all"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden">
        {/* Glow Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-[600px] rounded-full bg-blue-600/15 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 h-80 w-80 rounded-full bg-indigo-600/15 blur-[100px] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-950/40 px-3.5 py-1 text-xs font-semibold text-blue-400 mb-8 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            AI-Powered Career & Placement Management Platform
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.15]">
            Prepare Smarter.{' '}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Get Placement Ready.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed">
            An AI-powered placement platform that analyzes your skills, resume, preparation progress, and target jobs to build a deterministic, personalized preparation roadmap for you.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/auth/register"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-7 py-3.5 text-base font-semibold text-white shadow-xl shadow-blue-500/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              Start Free Assessment <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/auth/login"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-7 py-3.5 text-base font-semibold text-slate-200 hover:bg-slate-800 transition-all"
            >
              Explore Live Demo
            </Link>
          </div>

          {/* Interactive Hero Widget Preview */}
          <div className="mt-16 mx-auto max-w-5xl rounded-2xl border border-slate-800 bg-[#0c1222]/90 p-4 sm:p-6 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-500/80" />
                <span className="h-3 w-3 rounded-full bg-amber-500/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
                <span className="ml-2 text-xs font-mono text-slate-500">prepai.dev/dashboard</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                <CheckCircle2 className="h-3.5 w-3.5" /> Deterministic Placement Score
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              {/* Score Card */}
              <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-5">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Placement Readiness</p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-4xl font-extrabold text-white">82</span>
                  <span className="text-sm font-semibold text-slate-400">/ 100</span>
                  <span className="ml-auto text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    ↑ 8% this month
                  </span>
                </div>
                <div className="mt-4 space-y-1.5 text-xs text-slate-300">
                  <div className="flex justify-between"><span>DSA Coverage (25%)</span><span className="font-semibold text-blue-400">85%</span></div>
                  <div className="flex justify-between"><span>Tech Skills (20%)</span><span className="font-semibold text-blue-400">80%</span></div>
                  <div className="flex justify-between"><span>ATS Resume (15%)</span><span className="font-semibold text-blue-400">85%</span></div>
                </div>
              </div>

              {/* Today's Tasks */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Today's Focus</p>
                <div className="mt-3 space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2 rounded-lg bg-slate-800/60 p-2 text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Solve 2 Graph BFS Problems
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-slate-800/60 p-2 text-slate-200">
                    <div className="h-3.5 w-3.5 rounded border border-slate-600" /> Revise B-Trees & Indexing
                  </div>
                  <div className="flex items-center gap-2 rounded-lg bg-slate-800/60 p-2 text-slate-200">
                    <div className="h-3.5 w-3.5 rounded border border-slate-600" /> Practice STAR Behavioral Round
                  </div>
                </div>
              </div>

              {/* AI Recommendation */}
              <div className="rounded-xl border border-indigo-500/20 bg-indigo-950/20 p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" /> AI Recommendation
                  </p>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    "Your DSA performance is solid, but system design & cloud deployment are your biggest gaps for target Backend Developer roles."
                  </p>
                </div>
                <div className="mt-3">
                  <Link href="/auth/register" className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1">
                    Generate Your Plan <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Pipeline Section */}
      <section id="how-it-works" className="py-20 border-t border-slate-800/80 bg-slate-950/50">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-400">Continuous Feedback Loop</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              How PrepAI Accelerates Placements
            </p>
            <p className="mt-3 text-sm text-slate-400">
              Every major AI feature connects directly to your verified data, creating a continuous preparation loop.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {pipelineSteps.map((item, idx) => (
              <div
                key={item.step}
                onClick={() => setActiveStep(idx)}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                  activeStep === idx
                    ? 'border-blue-500 bg-blue-950/30 shadow-lg shadow-blue-500/10'
                    : 'border-slate-800 bg-slate-900/40 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600/20 text-xs font-bold text-blue-400">
                    {item.step}
                  </span>
                  {idx < 6 && <ChevronRight className="h-3.5 w-3.5 text-slate-600 hidden md:block" />}
                </div>
                <h3 className="text-xs font-bold text-white mb-1">{item.title}</h3>
                <p className="text-[11px] text-slate-400 leading-tight">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section id="features" className="py-24 border-t border-slate-800/80">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-400">Production SaaS Architecture</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Everything You Need To Get Hired
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div
                  key={i}
                  className="group relative rounded-2xl border border-slate-800 bg-[#0c1222] p-6 transition-all hover:border-slate-700 hover:shadow-xl"
                >
                  <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr ${f.color} shadow-md mb-5`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-20 border-t border-slate-800/80 bg-gradient-to-b from-[#0c1222] to-[#0b0f19]">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="rounded-3xl border border-blue-500/30 bg-gradient-to-tr from-blue-950/40 to-indigo-950/40 p-8 sm:p-12 shadow-2xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Start building your placement roadmap today.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-slate-300">
              Join students preparing with verified readiness scoring, progressive DSA coaching, and AI mock interview simulations.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/auth/register"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-base font-semibold text-white shadow-xl shadow-blue-500/25 hover:opacity-95 transition-all"
              >
                Create Student Account <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <p>© 2026 PrepAI — AI-Powered Career & Placement Preparation Platform.</p>
      </footer>
    </div>
  );
}
