'use client';

import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  Search,
  Sparkles,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Plus,
  Building2,
  Filter,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

export default function JobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Custom JD Analyzer Tab
  const [activeTab, setActiveTab] = useState<'EXPLORE' | 'ANALYZE_JD'>('EXPLORE');
  const [customJD, setCustomJD] = useState('');
  const [isAnalyzingJD, setIsAnalyzingJD] = useState(false);
  const [jdAnalysisResult, setJdAnalysisResult] = useState<any>(null);

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedCategory !== 'All') params.append('category', selectedCategory);

      const res = await fetch(`/api/jobs?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setJobs(data.jobs || []);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [searchQuery, selectedCategory]);

  const handleAnalyzeCustomJD = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customJD.trim() || isAnalyzingJD) return;

    setIsAnalyzingJD(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText: customJD }),
      });

      const data = await res.json();
      if (data.success) {
        setJdAnalysisResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzingJD(false);
    }
  };

  const handleQuickApply = async (job: any) => {
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: job.company,
          position: job.title,
          location: job.location,
          salary: job.salary,
          status: 'APPLIED',
          notes: `Added from Jobs Explorer with ${job.matchScore || 80}% profile match.`,
        }),
      });

      if (res.ok) {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
        alert(`Application for ${job.company} (${job.title}) tracked in Kanban Board!`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Job Match & JD Analyzer
            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-0.5 text-xs font-semibold text-blue-400">
              AI Recommendation
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Personalized role alignment based on your verified skills, DSA level, and resume
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex rounded-xl bg-slate-900/80 p-1.5 border border-slate-800">
          <button
            onClick={() => setActiveTab('EXPLORE')}
            className={cn(
              'rounded-lg px-4 py-1.5 text-xs font-bold transition-all',
              activeTab === 'EXPLORE' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            )}
          >
            Curated Jobs ({jobs.length})
          </button>
          <button
            onClick={() => setActiveTab('ANALYZE_JD')}
            className={cn(
              'rounded-lg px-4 py-1.5 text-xs font-bold transition-all flex items-center gap-1.5',
              activeTab === 'ANALYZE_JD' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            )}
          >
            <Sparkles className="h-3.5 w-3.5" /> Parse Custom JD
          </button>
        </div>
      </div>

      {activeTab === 'EXPLORE' ? (
        <>
          {/* Search Bar */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-4 flex flex-col sm:flex-row gap-3 shadow-lg">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search jobs by title, company, or tech stack..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-300 focus:outline-none"
            >
              <option value="All">All Categories</option>
              <option value="Backend">Backend</option>
              <option value="Full Stack">Full Stack</option>
              <option value="Software Engineer">Software Engineer</option>
            </select>
          </div>

          {/* Jobs Listing */}
          <div className="space-y-4">
            {isLoading ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-44 rounded-2xl bg-slate-800/60" />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-12 text-center text-slate-400">
                <Briefcase className="h-10 w-10 text-slate-600 mb-2 mx-auto" />
                <p className="text-sm font-semibold text-white">No Matching Openings Found</p>
                <p className="text-xs text-slate-500 mt-1">Try broadening your search query or parse a custom job description.</p>
              </div>
            ) : (
              jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4 hover:border-slate-700 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-white">{job.title}</h3>
                        <span className="rounded-full bg-slate-800 border border-slate-700 px-2.5 py-0.5 text-[10px] font-semibold text-slate-300">
                          {job.category}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-400 mt-1 flex items-center gap-2">
                        <span>{job.company}</span> • <span>{job.location}</span> • <span className="text-emerald-400 font-bold">{job.salary}</span>
                      </p>
                    </div>

                    {/* Match Score Badge & CTA */}
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl border border-blue-500/30 bg-blue-950/30 px-3.5 py-1.5 text-center">
                        <span className="text-[10px] font-bold text-blue-400 block">Match Score</span>
                        <span className="text-lg font-black text-white">{job.matchScore || 85}%</span>
                      </div>

                      <button
                        onClick={() => handleQuickApply(job)}
                        className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-bold text-white shadow-md hover:opacity-95 transition-all"
                      >
                        Apply & Track
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{job.description}</p>

                  {/* Skills tags */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/80">
                    <span className="text-[11px] font-semibold text-slate-400 mr-1">Required:</span>
                    {job.requiredSkillsList?.map((s: string, idx: number) => {
                      const isMatched = job.matchedSkills?.includes(s);
                      return (
                        <span
                          key={idx}
                          className={cn(
                            'rounded-md px-2 py-0.5 text-[10px] font-semibold border',
                            isMatched
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                          )}
                        >
                          {isMatched ? '✓ ' : '✗ '} {s}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        /* Custom JD Parser Tab */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-400" />
              Paste Job Description (JD)
            </h3>
            <p className="text-xs text-slate-400">
              Our AI engine will extract structured skill taxonomies, experience criteria, and compare with your live profile.
            </p>

            <form onSubmit={handleAnalyzeCustomJD} className="space-y-3">
              <textarea
                rows={10}
                required
                value={customJD}
                onChange={(e) => setCustomJD(e.target.value)}
                placeholder="Paste the full job posting or description here..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none font-mono leading-relaxed"
              />

              <button
                type="submit"
                disabled={isAnalyzingJD || !customJD.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 text-xs font-bold text-white shadow-md shadow-purple-500/20 hover:opacity-95 disabled:opacity-50 transition-all"
              >
                {isAnalyzingJD ? 'Extracting & Comparing Skills...' : 'Extract & Match with My Profile'}
              </button>
            </form>
          </div>

          {/* Analysis Results */}
          <div className="space-y-4">
            {jdAnalysisResult ? (
              <div className="rounded-2xl border border-purple-500/30 bg-[#0c1222] p-6 shadow-2xl space-y-5 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-purple-400 block">Extracted Job Profile</span>
                    <h3 className="text-lg font-bold text-white">{jdAnalysisResult.analysis?.jobTitle}</h3>
                    <p className="text-xs text-slate-400">{jdAnalysisResult.analysis?.company} • {jdAnalysisResult.analysis?.location}</p>
                  </div>

                  <div className="rounded-xl border border-purple-500/30 bg-purple-950/40 p-3 text-center">
                    <span className="text-[10px] font-bold uppercase text-purple-400 block">Candidate Match</span>
                    <span className="text-2xl font-black text-white">{jdAnalysisResult.match?.matchScore || 78}%</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800">
                    <span className="font-bold text-emerald-400 block mb-1">✓ Matched Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {jdAnalysisResult.match?.matchedSkills?.map((s: string, idx: number) => (
                        <span key={idx} className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-900/60 p-3 border border-slate-800">
                    <span className="font-bold text-rose-400 block mb-1">✗ Missing Skills</span>
                    <div className="flex flex-wrap gap-1">
                      {jdAnalysisResult.match?.missingSkills?.map((s: string, idx: number) => (
                        <span key={idx} className="rounded bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-300">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {jdAnalysisResult.match?.experienceGap && (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-950/20 p-3 text-xs text-amber-300">
                    <strong>Experience Gap:</strong> {jdAnalysisResult.match.experienceGap}
                  </div>
                )}

                <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/40 p-3 rounded-xl border border-slate-800">
                  <strong>Recommended Next Steps:</strong> {jdAnalysisResult.match?.recommendedAction}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-12 text-center text-slate-400">
                <Sparkles className="h-10 w-10 text-slate-600 mb-2 mx-auto" />
                <h4 className="text-sm font-bold text-white">No JD Analyzed Yet</h4>
                <p className="text-xs text-slate-500 mt-1">Paste a job posting on the left to extract skills and match against your verified profile.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
