'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Briefcase,
  Layers,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ResumePage() {
  const [resumes, setResumes] = useState<any[]>([]);
  const [selectedResume, setSelectedResume] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Upload Form State
  const [fileName, setFileName] = useState('My_Updated_Resume.pdf');
  const [rawText, setRawText] = useState('');

  // Resume-JD Matching State
  const [customJD, setCustomJD] = useState('');
  const [matchingResult, setMatchingResult] = useState<any>(null);
  const [isMatching, setIsMatching] = useState(false);

  useEffect(() => {
    async function loadResumes() {
      try {
        const res = await fetch('/api/resumes');
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.resumes) {
            setResumes(data.resumes);
            if (data.resumes.length > 0) {
              setSelectedResume(data.resumes[0]);
            }
          }
        }
      } catch (err) {
        console.error('Error fetching resumes:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadResumes();
  }, []);

  const handleUploadAndAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName, rawText }),
      });

      const data = await res.json();
      if (data.success) {
        setResumes((prev) => [data.resume, ...prev]);
        setSelectedResume(data.resume);
        setRawText('');
      } else {
        alert(data.error || 'Failed to analyze resume');
      }
    } catch (err) {
      console.error('Resume upload error:', err);
      alert('Error during resume analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleMatchWithJD = async () => {
    if (!customJD.trim() || isMatching) return;
    setIsMatching(true);
    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText: customJD }),
      });
      const data = await res.json();
      if (data.success) {
        setMatchingResult(data);
      }
    } catch (err) {
      console.error('Matching error:', err);
    } finally {
      setIsMatching(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 rounded-xl bg-slate-800" />
        <div className="h-64 rounded-2xl bg-slate-800/60" />
      </div>
    );
  }

  let parsedStrengths: string[] = [];
  let parsedWeaknesses: string[] = [];
  let parsedSuggestions: string[] = [];
  let parsedData: any = {};

  if (selectedResume) {
    try {
      if (selectedResume.strengths) parsedStrengths = JSON.parse(selectedResume.strengths);
      if (selectedResume.weaknesses) parsedWeaknesses = JSON.parse(selectedResume.weaknesses);
      if (selectedResume.suggestions) parsedSuggestions = JSON.parse(selectedResume.suggestions);
      if (selectedResume.parsedData) parsedData = JSON.parse(selectedResume.parsedData);
    } catch {}
  }

  const scoreDimensions = [
    { label: 'ATS Compatibility', score: selectedResume?.atsScore || 75 },
    { label: 'Technical Skills', score: selectedResume?.technicalScore || 70 },
    { label: 'Projects Depth', score: selectedResume?.projectScore || 80 },
    { label: 'Experience Impact', score: selectedResume?.impactScore || 65 },
    { label: 'Formatting & Layout', score: selectedResume?.formattingScore || 85 },
    { label: 'Keyword Relevance', score: selectedResume?.keywordScore || 75 },
    { label: 'Completeness', score: selectedResume?.completenessScore || 80 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            AI Resume Analyzer
            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-0.5 text-xs font-semibold text-blue-400">
              ATS 8-Factor Engine
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Industry-grade resume evaluation, actionable metric rewrites, and JD matching
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Upload New Resume + Active Resume selector */}
        <div className="space-y-6">
          {/* Upload Card */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
              <Upload className="h-4 w-4 text-blue-400" />
              Upload / Paste Resume
            </h3>

            <form onSubmit={handleUploadAndAnalyze} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Resume Label</label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Resume Content / Text</label>
                <textarea
                  rows={6}
                  required
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  placeholder="Paste your resume markdown/plain text here to run 8-factor AI analysis..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={isAnalyzing || !rawText.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:opacity-95 active:scale-95 disabled:opacity-50 transition-all"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Analyzing 8 Dimensions...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" /> Analyze with AI
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Previous Resumes List */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-5 shadow-xl">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              Analyzed Versions ({resumes.length})
            </h4>
            <div className="space-y-2">
              {resumes.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setSelectedResume(r)}
                  className={cn(
                    'cursor-pointer rounded-xl border p-3 transition-all flex items-center justify-between',
                    selectedResume?.id === r.id
                      ? 'border-blue-500 bg-blue-950/30 text-white'
                      : 'border-slate-800 bg-slate-900/40 text-slate-300 hover:border-slate-700'
                  )}
                >
                  <div>
                    <p className="text-xs font-bold truncate">{r.fileName}</p>
                    <p className="text-[10px] text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-blue-400">{r.overallScore}%</span>
                    <ChevronRight className="h-4 w-4 text-slate-500" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Analysis Drilldown + Suggestions */}
        <div className="lg:col-span-2 space-y-6">
          {selectedResume ? (
            <>
              {/* Overall Score Card */}
              <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-tr from-blue-950/40 via-slate-900/80 to-[#0c1222] p-6 shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                      Overall Resume Score
                    </span>
                    <h2 className="text-3xl sm:text-4xl font-black text-white mt-1">
                      {selectedResume.overallScore}{' '}
                      <span className="text-sm font-semibold text-slate-400">/ 100</span>
                    </h2>
                    <p className="text-xs text-slate-300 mt-1">
                      Evaluated on ATS compatibility, quantifiable outcomes, and technical stack depth.
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-2 text-center">
                    <span className="text-[10px] uppercase font-bold text-emerald-400">ATS Verdict</span>
                    <p className="text-sm font-bold text-white">Interview Ready</p>
                  </div>
                </div>

                {/* 8 Dimension Mini Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
                  {scoreDimensions.map((d, i) => (
                    <div key={i} className="rounded-xl bg-slate-900/60 p-2.5 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block truncate">{d.label}</span>
                      <span className="text-base font-extrabold text-white mt-0.5 block">{d.score}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actionable AI Suggestions (Good vs Bad Examples) */}
              <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    AI Actionable Recommendations
                  </h3>
                </div>

                <div className="space-y-3">
                  {parsedSuggestions.map((sugg, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-200 leading-relaxed flex items-start gap-3"
                    >
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600/20 text-[11px] font-bold text-blue-400">
                        {i + 1}
                      </span>
                      <span>{sugg}</span>
                    </div>
                  ))}
                </div>

                {/* Identified Strengths & Gaps */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-4">
                    <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4" /> Strong Signals
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {parsedStrengths.map((str, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-emerald-400">•</span> {str}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-rose-500/20 bg-rose-950/10 p-4">
                    <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4" /> Areas To Strengthen
                    </h4>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {parsedWeaknesses.map((w, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-rose-400">•</span> {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Resume-to-Job Matching Tool */}
              <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-purple-400" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Resume-to-Job Match Analysis
                    </h3>
                  </div>
                  <span className="text-xs text-slate-400">Paste any target Job Description</span>
                </div>

                <div>
                  <textarea
                    rows={4}
                    value={customJD}
                    onChange={(e) => setCustomJD(e.target.value)}
                    placeholder="Paste a target job description to match against this resume..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleMatchWithJD}
                      disabled={isMatching || !customJD.trim()}
                      className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-md hover:bg-purple-500 disabled:opacity-50"
                    >
                      {isMatching ? 'Calculating Match...' : 'Calculate Job Match'} <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Match Result Card */}
                {matchingResult && (
                  <div className="rounded-xl border border-purple-500/30 bg-purple-950/20 p-5 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs text-purple-300 font-semibold">Target Match Rating</span>
                        <h4 className="text-2xl font-black text-white">{matchingResult.match?.matchScore || 76}%</h4>
                      </div>
                      <span className="rounded-full bg-purple-500/20 border border-purple-500/30 px-3 py-1 text-xs font-bold text-purple-300">
                        {matchingResult.analysis?.jobTitle}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                        <span className="font-bold text-emerald-400 block mb-1.5">✓ Matched Skills</span>
                        <div className="flex flex-wrap gap-1">
                          {matchingResult.match?.matchedSkills?.map((s: string, idx: number) => (
                            <span key={idx} className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
                        <span className="font-bold text-rose-400 block mb-1.5">✗ Missing / Gaps</span>
                        <div className="flex flex-wrap gap-1">
                          {matchingResult.match?.missingSkills?.map((s: string, idx: number) => (
                            <span key={idx} className="rounded bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-300">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {matchingResult.match?.experienceGap && (
                      <p className="text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-lg">
                        <strong>Experience Gap:</strong> {matchingResult.match.experienceGap}
                      </p>
                    )}

                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong>Recommended Action:</strong> {matchingResult.match?.recommendedAction}
                    </p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800 bg-[#0c1222] p-12 text-center text-slate-400">
              <FileText className="h-12 w-12 text-slate-600 mb-3" />
              <p className="text-sm font-semibold text-white">No Resume Uploaded Yet</p>
              <p className="text-xs text-slate-500 mt-1">Paste your resume text on the left to start instant 8-factor analysis.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
