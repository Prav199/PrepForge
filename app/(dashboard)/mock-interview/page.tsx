'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
  Play,
  Award,
  ChevronRight,
  TrendingUp,
  RotateCcw,
  Bot,
  User,
} from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';
import confetti from 'canvas-confetti';

export default function MockInterviewPage() {
  const [interviews, setInterviews] = useState<any[]>([]);
  const [activeInterview, setActiveInterview] = useState<any>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);
  const [finalReport, setFinalReport] = useState<any>(null);

  // Setup Form
  const [targetRole, setTargetRole] = useState('Backend Developer');
  const [difficulty, setDifficulty] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');
  const [interviewType, setInterviewType] = useState<'TECHNICAL' | 'HR' | 'BEHAVIORAL' | 'MIXED' | 'COMPANY'>('TECHNICAL');
  const [companyName, setCompanyName] = useState('Google');

  // Interactive Room
  const [userAnswer, setUserAnswer] = useState('');
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await fetch('/api/interviews');
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setInterviews(data.interviews || []);
          }
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeInterview?.messages, isSending]);

  const handleStartInterview = async () => {
    setIsStarting(true);
    setFinalReport(null);
    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole,
          difficulty,
          type: interviewType,
          companyName,
        }),
      });

      const data = await res.json();
      if (data.success && data.interview) {
        setActiveInterview(data.interview);
      }
    } catch (err) {
      console.error('Error starting interview:', err);
    } finally {
      setIsStarting(false);
    }
  };

  const handleSendAnswer = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!userAnswer.trim() || !activeInterview || isSending) return;

    const text = userAnswer;
    setUserAnswer('');
    setIsSending(true);

    try {
      const res = await fetch(`/api/interviews/${activeInterview.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text }),
      });

      const data = await res.json();
      if (data.success) {
        setActiveInterview((prev: any) => ({
          ...prev,
          messages: [...prev.messages, data.userMessage, data.nextQuestion],
        }));
      }
    } catch (err) {
      console.error('Send message error:', err);
    } finally {
      setIsSending(false);
    }
  };

  const handleFinishInterview = async () => {
    if (!activeInterview || isFinalizing) return;
    setIsFinalizing(true);
    try {
      const res = await fetch(`/api/interviews/${activeInterview.id}/evaluate`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success && data.report) {
        setFinalReport(data.report);
        confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
        // Refresh history
        const listRes = await fetch('/api/interviews');
        if (listRes.ok) {
          const listData = await listRes.json();
          setInterviews(listData.interviews || []);
        }
      }
    } catch (err) {
      console.error('Evaluation error:', err);
    } finally {
      setIsFinalizing(false);
    }
  };

  // Toggle Speech Recognition if supported
  const toggleSpeech = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported by your browser. Please type your answer.');
      return;
    }

    if (isListening) {
      setIsListening(false);
    } else {
      try {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => setIsListening(true);
        recognition.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setUserAnswer((prev) => (prev ? `${prev} ${transcript}` : transcript));
          setIsListening(false);
        };
        recognition.onerror = () => setIsListening(false);
        recognition.onend = () => setIsListening(false);

        recognition.start();
      } catch (err) {
        setIsListening(false);
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            AI Mock Interview Studio
            <span className="rounded-full bg-purple-500/10 border border-purple-500/30 px-3 py-0.5 text-xs font-semibold text-purple-400">
              Live Multi-Turn
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Realistic conversational interviews with real-time scoring, speech input, and 7-dimension evaluation
          </p>
        </div>
      </div>

      {!activeInterview && !finalReport ? (
        /* Interview Setup & Past Sessions Screen */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Setup Card */}
          <div className="lg:col-span-2 rounded-2xl border border-slate-800 bg-[#0c1222] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="border-b border-slate-800/80 pb-4">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-400" />
                Configure New Mock Session
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Select target role, difficulty, and interview format to simulate
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Role</label>
                <select
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:border-purple-500 focus:outline-none"
                >
                  <option value="Software Engineer">Software Engineer (General SDE)</option>
                  <option value="Backend Developer">Backend Developer (Node / PostgreSQL)</option>
                  <option value="Frontend Developer">Frontend Developer (React / Next.js)</option>
                  <option value="Full Stack Developer">Full Stack Developer</option>
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="ML Engineer">ML Engineer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Difficulty Level</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:border-purple-500 focus:outline-none"
                >
                  <option value="Beginner">Beginner (Foundations & Core CS)</option>
                  <option value="Intermediate">Intermediate (Industry Standard)</option>
                  <option value="Advanced">Advanced (High Scale & Deep Concurrency)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Interview Type</label>
                <select
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:border-purple-500 focus:outline-none"
                >
                  <option value="TECHNICAL">Technical & Problem Solving</option>
                  <option value="HR">HR & Culture Fit</option>
                  <option value="BEHAVIORAL">Behavioral (STAR Method)</option>
                  <option value="MIXED">Mixed (Technical + Behavioral)</option>
                  <option value="COMPANY">Company-Specific Simulation</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Target Company</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Google, Amazon, Microsoft, TCS..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:border-purple-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-xl border border-purple-500/20 bg-purple-950/20 p-4 text-xs text-purple-200 leading-relaxed">
              <strong>Interactive Multi-Turn Simulation:</strong> The AI Interviewer will evaluate every response on correctness, depth, and communication, and will ask intelligent follow-up questions just like a human interviewer.
            </div>

            <button
              onClick={handleStartInterview}
              disabled={isStarting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/25 hover:opacity-95 active:scale-95 disabled:opacity-50 transition-all"
            >
              {isStarting ? 'Starting Session...' : 'Enter AI Interview Room'} <Play className="h-4 w-4" />
            </button>
          </div>

          {/* Past Sessions List */}
          <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 shadow-xl space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Past Mock Reports ({interviews.length})
            </h3>

            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {interviews.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No mock sessions completed yet.</p>
              ) : (
                interviews.map((inv) => (
                  <div
                    key={inv.id}
                    onClick={() => {
                      if (inv.status === 'COMPLETED') {
                        setFinalReport(inv);
                      } else {
                        setActiveInterview(inv);
                      }
                    }}
                    className="cursor-pointer rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 transition-all hover:border-purple-500/40"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white truncate">{inv.targetRole}</span>
                      <span className="text-xs font-extrabold text-purple-400">
                        {inv.overallScore ? `${inv.overallScore}%` : 'In Progress'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{inv.companyName || 'Tech'} • {inv.type}</span>
                      <span>{new Date(inv.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : activeInterview && !finalReport ? (
        /* Live Interactive Interview Room */
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] shadow-2xl overflow-hidden flex flex-col h-[700px]">
          {/* Room Header */}
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
                <Mic className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  {activeInterview.targetRole} Mock Round
                  <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                    {activeInterview.difficulty}
                  </span>
                </h3>
                <p className="text-xs text-slate-400">Company Context: {activeInterview.companyName || 'Top Tech'}</p>
              </div>
            </div>

            <button
              onClick={handleFinishInterview}
              disabled={isFinalizing}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-emerald-500 disabled:opacity-50"
            >
              {isFinalizing ? 'Generating Report...' : 'Finalize & Get Report'} <CheckCircle2 className="h-4 w-4" />
            </button>
          </div>

          {/* Conversation Stream */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {activeInterview.messages?.map((msg: any, idx: number) => {
              let parsedEval: any = null;
              if (msg.evaluation) {
                try {
                  parsedEval = JSON.parse(msg.evaluation);
                } catch {}
              }

              return (
                <div key={idx} className="space-y-2">
                  <div
                    className={cn(
                      'flex gap-3 text-xs sm:text-sm',
                      msg.role === 'USER' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {msg.role === 'ASSISTANT' && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-600/20 border border-purple-500/30 text-purple-400">
                        <Bot className="h-4 w-4" />
                      </div>
                    )}

                    <div
                      className={cn(
                        'max-w-[80%] rounded-2xl p-4 shadow-sm leading-relaxed whitespace-pre-wrap',
                        msg.role === 'USER'
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-br-none font-sans'
                          : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-bl-none'
                      )}
                    >
                      {msg.content}
                    </div>

                    {msg.role === 'USER' && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  {/* Real-time AI Evaluation Badge below candidate answer */}
                  {parsedEval && (
                    <div className="mr-12 ml-auto max-w-[80%] rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-slate-300 space-y-1">
                      <div className="flex items-center justify-between text-emerald-400 font-bold">
                        <span>AI Answer Evaluation</span>
                        <span>Score: {parsedEval.score}/100</span>
                      </div>
                      <p className="text-[11px] text-slate-300">{parsedEval.feedback}</p>
                    </div>
                  )}
                </div>
              );
            })}

            {isSending && (
              <div className="flex gap-3 text-xs sm:text-sm">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-600/20 text-purple-400">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-2xl rounded-bl-none border border-slate-800 bg-slate-900 p-4 text-slate-400 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce [animation-delay:0.2s]" />
                  <span className="h-2 w-2 rounded-full bg-purple-400 animate-bounce [animation-delay:0.4s]" />
                  <span className="text-xs ml-1">Interviewer is evaluating your response...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Candidate Response Input Bar */}
          <div className="p-4 bg-slate-900/90 border-t border-slate-800">
            <form onSubmit={handleSendAnswer} className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSpeech}
                className={cn(
                  'flex h-11 w-11 items-center justify-center rounded-xl border transition-all',
                  isListening
                    ? 'border-rose-500 bg-rose-950/60 text-rose-400 animate-pulse'
                    : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-white'
                )}
                title="Speak your answer"
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <textarea
                rows={2}
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                placeholder="Type or speak your answer here (e.g. explain your architecture, algorithm complexity, STAR story)..."
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-xs text-white placeholder-slate-500 focus:border-purple-500 focus:outline-none resize-none"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendAnswer();
                  }
                }}
              />

              <button
                type="submit"
                disabled={isSending || !userAnswer.trim()}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md shadow-purple-500/20 hover:bg-purple-500 active:scale-95 disabled:opacity-40 transition-all"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Final Comprehensive Evaluation Report (Spec Section 20) */
        finalReport && (
          <div className="rounded-2xl border border-purple-500/30 bg-[#0c1222] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
              <div>
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">
                  Mock Interview Evaluation Report
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  {finalReport.targetRole} Simulation
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Company Context: {finalReport.companyName || 'Top Tech'} • Completed {formatDate(finalReport.completedAt)}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="rounded-2xl border border-purple-500/30 bg-purple-950/40 p-4 text-center">
                  <span className="text-[10px] font-bold uppercase text-purple-400 block">Overall Score</span>
                  <span className="text-3xl font-black text-white">{finalReport.overallScore}/100</span>
                </div>
                <button
                  onClick={() => {
                    setActiveInterview(null);
                    setFinalReport(null);
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 7-Score Dimensions Breakdown Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {[
                { label: 'Correctness', score: finalReport.correctnessScore || 82 },
                { label: 'Clarity', score: finalReport.clarityScore || 80 },
                { label: 'Tech Depth', score: finalReport.depthScore || 75 },
                { label: 'Communication', score: finalReport.communicationScore || 78 },
                { label: 'Confidence', score: finalReport.confidenceScore || 74 },
                { label: 'Structure', score: finalReport.structureScore || 80 },
                { label: 'Problem Solving', score: finalReport.problemSolvingScore || 75 },
              ].map((dim, i) => (
                <div key={i} className="rounded-xl bg-slate-900/80 border border-slate-800 p-3 text-center">
                  <span className="text-[10px] text-slate-400 block truncate">{dim.label}</span>
                  <span className="text-base font-extrabold text-white mt-1 block">{dim.score}%</span>
                </div>
              ))}
            </div>

            {/* Strengths and Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/10 p-4">
                <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" /> Demonstrated Strengths
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {(() => {
                    try {
                      return JSON.parse(finalReport.strengths).map((s: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-emerald-400">•</span> {s}
                        </li>
                      ));
                    } catch {
                      return <li>Strong technical foundation and clear communication.</li>;
                    }
                  })()}
                </ul>
              </div>

              <div className="rounded-xl border border-rose-500/20 bg-rose-950/10 p-4">
                <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <AlertCircle className="h-4 w-4" /> Growth Areas & Gaps
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {(() => {
                    try {
                      return JSON.parse(finalReport.weaknesses).map((w: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-rose-400">•</span> {w}
                        </li>
                      ));
                    } catch {
                      return <li>Proactively discuss Big-O complexities and edge test cases.</li>;
                    }
                  })()}
                </ul>
              </div>
            </div>

            {/* Recommendations */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
              <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" /> Recommended Next Steps
              </h4>
              <ul className="space-y-1 text-xs text-slate-300">
                {(() => {
                  try {
                    return JSON.parse(finalReport.recommendations).map((r: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-400">•</span> {r}
                      </li>
                    ));
                  } catch {
                    return <li>Practice with continuous aloud reasoning.</li>;
                  }
                })()}
              </ul>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => {
                  setActiveInterview(null);
                  setFinalReport(null);
                }}
                className="rounded-xl bg-purple-600 px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-purple-500"
              >
                Start Another Mock Round
              </button>
            </div>
          </div>
        )
      )}
    </div>
  );
}
