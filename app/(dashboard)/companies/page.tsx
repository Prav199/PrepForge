'use client';

import React, { useState, useEffect } from 'react';
import {
  Building2,
  Search,
  Sparkles,
  ExternalLink,
  ChevronRight,
  BookOpen,
  Award,
  Layers,
  Code2,
  X,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Company Prep Plan Modal State
  const [selectedCompany, setSelectedCompany] = useState<any>(null);
  const [prepPlan, setPrepPlan] = useState<any>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);

  const fetchCompanies = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);

      const res = await fetch(`/api/companies?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setCompanies(data.companies || []);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, [searchQuery]);

  const handleGenerateCompanyPlan = async (company: any) => {
    setSelectedCompany(company);
    setIsGeneratingPlan(true);
    setPrepPlan(null);

    try {
      const res = await fetch(`/api/companies/${company.id}/prep-plan`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success && data.prepPlan) {
        setPrepPlan(data.prepPlan);
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  if (isLoading && companies.length === 0) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-slate-800/60" />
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
            Company Preparation Hub
            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-0.5 text-xs font-semibold text-blue-400">
              Company AI Guides
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Curated hiring patterns, interview round breakdowns, and one-click customized company prep plans
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-4 flex gap-3 shadow-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search company (Google, Amazon, Microsoft, TCS, Infosys...)"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {companies.map((comp) => (
          <div
            key={comp.id}
            className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4 hover:border-slate-700 transition-all flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600/20 to-indigo-600/20 border border-blue-500/30 text-blue-400 font-bold text-lg">
                    {comp.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{comp.name}</h3>
                    <p className="text-xs text-slate-400">{comp.industry}</p>
                  </div>
                </div>

                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[10px] font-bold border',
                    comp.dsaDifficulty.includes('Hard')
                      ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                      : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  )}
                >
                  DSA: {comp.dsaDifficulty}
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">{comp.description}</p>

              {/* Rounds & Topics */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80 text-xs">
                <div>
                  <span className="font-semibold text-slate-400 block text-[11px] mb-1">Frequently Asked Topics:</span>
                  <div className="flex flex-wrap gap-1">
                    {comp.frequentTopicsList?.map((t: string, idx: number) => (
                      <span key={idx} className="rounded bg-slate-900 border border-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-semibold text-slate-400 block text-[11px] mb-1">Interview Rounds:</span>
                  <div className="space-y-1">
                    {comp.interviewRoundsList?.slice(0, 3).map((r: string, idx: number) => (
                      <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-400">
                        <span className="text-blue-400">•</span> {r}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-4 border-t border-slate-800/80">
              <button
                onClick={() => handleGenerateCompanyPlan(comp)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:opacity-95 transition-all"
              >
                <Sparkles className="h-3.5 w-3.5" /> Prepare for {comp.name}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* AI Company Prep Plan Modal */}
      {(selectedCompany || isGeneratingPlan) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#0c1222] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 p-5">
              <div>
                <span className="text-[10px] font-bold uppercase text-blue-400 block">AI Preparation Blueprint</span>
                <h3 className="text-base font-bold text-white">{selectedCompany?.name} Strategy Guide</h3>
              </div>
              <button
                onClick={() => {
                  setSelectedCompany(null);
                  setPrepPlan(null);
                }}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {isGeneratingPlan ? (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                  <RefreshCw className="h-8 w-8 text-blue-400 animate-spin mb-3" />
                  <p className="text-xs">Formulating tailored strategy for {selectedCompany?.name}...</p>
                </div>
              ) : prepPlan ? (
                <>
                  <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-4 text-xs text-slate-200 leading-relaxed">
                    <strong className="text-blue-400 block mb-1">Hiring Loop Overview:</strong>
                    {prepPlan.hiringOverview}
                  </div>

                  {/* Round by Round Strategy */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Round-by-Round Strategy ({prepPlan.roundsStrategy?.length} Rounds)
                    </h4>
                    {prepPlan.roundsStrategy?.map((r: any, idx: number) => (
                      <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{r.roundName}</span>
                          <span className="text-[10px] text-blue-400 font-semibold">{r.focusTopics?.join(', ')}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{r.preparationTips}</p>
                      </div>
                    ))}
                  </div>

                  {/* Priority DSA Topics */}
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-4 text-xs">
                    <span className="font-bold text-emerald-400 uppercase tracking-wider block mb-2">
                      Priority Problem Solving Focus:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {prepPlan.priorityDSATopics?.map((t: string, idx: number) => (
                        <span key={idx} className="rounded-md bg-emerald-500/20 text-emerald-300 px-2 py-0.5 text-[11px] font-semibold">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Sample Mock Questions */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Target Interview Simulation Questions
                    </h4>
                    {prepPlan.mockInterviewQuestions?.map((mq: any, idx: number) => (
                      <div key={idx} className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 text-xs space-y-1">
                        <span className="font-semibold text-white block">{mq.question}</span>
                        <p className="text-[11px] text-purple-300">Tip: {mq.modelAnswerTip}</p>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex justify-end">
              <button
                onClick={() => {
                  setSelectedCompany(null);
                  setPrepPlan(null);
                }}
                className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-500"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
