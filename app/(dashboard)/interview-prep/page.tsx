'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Code2,
  Users,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Search,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function InterviewPrepPage() {
  const [activeTrack, setActiveTrack] = useState<'TECHNICAL' | 'HR' | 'BEHAVIORAL'>('TECHNICAL');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['tech-1', 'hr-1']));

  const techCategories = ['All', 'DSA', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'System Design', 'Web Development'];

  const questionsData = [
    {
      id: 'tech-1',
      track: 'TECHNICAL',
      category: 'DBMS',
      question: 'How do B-Tree indexes differ from Hash indexes in PostgreSQL, and when does adding an index hurt performance?',
      modelAnswer: `B-Tree indexes maintain a balanced tree structure where leaf nodes are sorted and doubly linked. They support equality queries, range queries (BETWEEN, <, >), and ordered sorting in O(log N) time.\n\nHash indexes only support exact equality checks (=) in O(1) average time, but do not support range scans or ordering.\n\nAdding an index hurts write performance (INSERT, UPDATE, DELETE) because the database engine must synchronously update both the heap table and all associated indexes, increasing I/O write amplification and storage overhead.`,
      keyPoints: ['Logarithmic O(log N) traversal', 'Range queries vs Equality only', 'Write amplification overhead', 'Heap tuple maintenance'],
    },
    {
      id: 'tech-2',
      track: 'TECHNICAL',
      category: 'System Design',
      question: 'Explain how you would design a rate limiter for a public REST API. Compare Token Bucket with Leaky Bucket.',
      modelAnswer: `A rate limiter protects downstream services from Denial of Service (DoS) and resource starvation.\n\n1. Token Bucket: Tokens are continuously added at a fixed rate r up to capacity b. Each request consumes 1 token. It allows bursts of traffic up to bucket capacity.\n2. Leaky Bucket: Requests are queued in a FIFO buffer and processed at a smooth constant rate. Excess requests overflow and are dropped (HTTP 429 Too Many Requests).\n\nIn distributed architectures, Redis with Lua scripts or Sliding Window Log in-memory caches are used for atomic concurrency.`,
      keyPoints: ['Token Bucket allows bursts', 'Leaky Bucket smoothens rate', 'HTTP 429 status code', 'Atomic Redis Lua scripts'],
    },
    {
      id: 'tech-3',
      track: 'TECHNICAL',
      category: 'Operating Systems',
      question: 'What is the difference between a Process and a Thread, and what causes a Deadlock?',
      modelAnswer: `A Process is an independent executing program with its own isolated address space, heap, file descriptors, and registers. A Thread is a lightweight execution unit within a process that shares the heap, global variables, and code section with sibling threads, while having its own stack.\n\nDeadlock occurs when four Coffman conditions hold simultaneously: 1) Mutual Exclusion, 2) Hold and Wait, 3) No Preemption, and 4) Circular Wait.`,
      keyPoints: ['Isolated address space vs Shared memory', 'Thread context switch is cheaper', 'Four Coffman Conditions', 'Mutex & Semaphore synchronization'],
    },
    {
      id: 'tech-4',
      track: 'TECHNICAL',
      category: 'Web Development',
      question: 'What is the Event Loop in Node.js / JavaScript, and how do Microtasks differ from Macrotasks?',
      modelAnswer: `JavaScript is single-threaded. The Event Loop continuously checks if the Call Stack is empty. When empty, it processes tasks from task queues.\n\nMicrotasks (Promises, process.nextTick, queueMicrotask) have higher priority and are executed immediately after the current operation finishes and before the event loop advances to the next Macrotask (setTimeout, setInterval, setImmediate, I/O callbacks).`,
      keyPoints: ['Single-threaded non-blocking I/O', 'Call Stack & Task Queues', 'Microtasks executed before next Macrotask', 'Libuv event loop phases'],
    },
    {
      id: 'hr-1',
      track: 'HR',
      category: 'General HR',
      question: 'Tell me about yourself and why you are interested in this software engineering role.',
      modelAnswer: `Use the Present-Past-Future formula:\n1. Present: "I am a final-year Computer Science student passionate about distributed backend systems and full-stack web applications."\n2. Past: "Over the past two years, I built a microservices e-commerce platform and completed an SDE internship at CloudScale optimizing API query throughput by 35%."\n3. Future: "I am excited by your company's high-throughput architecture and want to contribute my problem-solving and scalable design skills to your engineering team."`,
      keyPoints: ['Present-Past-Future formula', 'Connect background to company mission', 'Highlight quantified impact', 'Keep under 2 minutes'],
    },
    {
      id: 'hr-2',
      track: 'HR',
      category: 'Career Goals',
      question: 'Where do you see yourself in 3 to 5 years as a Software Engineer?',
      modelAnswer: `In 3 to 5 years, I aim to have developed deep technical mastery in architecting large-scale backend systems, taking ownership of end-to-end service lifecycles, and mentoring junior engineers. I want to become a go-to technical lead in distributed data reliability and system scalability.`,
      keyPoints: ['Technical depth progression', 'Product ownership', 'Mentorship & leadership', 'Company alignment'],
    },
    {
      id: 'behav-1',
      track: 'BEHAVIORAL',
      category: 'STAR Framework',
      question: 'Tell me about a time you faced a difficult technical bug or project conflict under a tight deadline.',
      modelAnswer: `Structure using STAR:\n- Situation: During our capstone deployment, concurrent WebSocket connections caused memory leaks and degraded server response times 2 days before deadline.\n- Task: I was responsible for diagnosing the root cause and restoring system stability without rewriting the core protocol.\n- Action: I profiled the Node.js memory heap using Chrome DevTools, identified unbounded event listener closures, and introduced an LRU cache with connection heartbeat eviction.\n- Result: Memory consumption stabilized by 60%, and our service successfully handled 1,500 simultaneous users during final presentation.`,
      keyPoints: ['Situation: Clear context', 'Task: Your personal ownership', 'Action: Concrete technical decision', 'Result: Quantified measurable outcome'],
    },
    {
      id: 'behav-2',
      track: 'BEHAVIORAL',
      category: 'STAR Framework',
      question: 'Describe a situation where you had a disagreement with a teammate on an architectural approach. How did you resolve it?',
      modelAnswer: `Situation: In an internship project, my teammate favored MongoDB for document flexibility, while I recommended PostgreSQL for relational integrity.\nTask: We needed to align on a single database choice before starting development.\nAction: Instead of debating preferences, I created a benchmarking spike comparing query complexity for relational joins and transaction ACID requirements. We reviewed the trade-offs together with our team lead.\nResult: We chose PostgreSQL with JSONB columns, getting the best of both relational guarantees and flexible attributes. We delivered the project on time.`,
      keyPoints: ['Data-driven resolution', 'Focus on product trade-offs over ego', 'Collaborative consensus', 'On-time delivery'],
    },
  ];

  const toggleExpand = (id: string) => {
    const next = new Set(expandedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedIds(next);
  };

  const filteredQuestions = questionsData.filter((q) => {
    if (activeTrack === 'TECHNICAL' && q.track !== 'TECHNICAL') return false;
    if (activeTrack === 'HR' && q.track !== 'HR') return false;
    if (activeTrack === 'BEHAVIORAL' && q.track !== 'BEHAVIORAL') return false;
    if (activeTrack === 'TECHNICAL' && selectedCategory !== 'All' && q.category !== selectedCategory) {
      return false;
    }
    if (searchQuery) {
      const qLower = searchQuery.toLowerCase();
      return q.question.toLowerCase().includes(qLower) || q.modelAnswer.toLowerCase().includes(qLower);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Interview Question Bank
            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-0.5 text-xs font-semibold text-blue-400">
              Technical & STAR Tracks
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Curated high-yield placement questions with model answers and evaluation rubrics
          </p>
        </div>
      </div>

      {/* Track Selector Tabs */}
      <div className="flex rounded-xl bg-slate-900/80 p-1.5 border border-slate-800 max-w-md">
        <button
          onClick={() => setActiveTrack('TECHNICAL')}
          className={cn(
            'flex-1 rounded-lg py-2 text-xs font-bold transition-all',
            activeTrack === 'TECHNICAL' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          )}
        >
          Technical Track
        </button>
        <button
          onClick={() => setActiveTrack('HR')}
          className={cn(
            'flex-1 rounded-lg py-2 text-xs font-bold transition-all',
            activeTrack === 'HR' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          )}
        >
          HR & Motivation
        </button>
        <button
          onClick={() => setActiveTrack('BEHAVIORAL')}
          className={cn(
            'flex-1 rounded-lg py-2 text-xs font-bold transition-all',
            activeTrack === 'BEHAVIORAL' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          )}
        >
          STAR Behavioral
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-4 space-y-3 shadow-lg">
        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search questions by keyword, topic, or concept..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
          />
        </div>

        {activeTrack === 'TECHNICAL' && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 text-xs">
            {techCategories.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={cn(
                  'whitespace-nowrap rounded-lg px-3 py-1 font-semibold transition-colors',
                  selectedCategory === c
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
                )}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Questions Accordion List */}
      <div className="space-y-4">
        {filteredQuestions.map((q) => {
          const isExpanded = expandedIds.has(q.id);

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-800 bg-[#0c1222] shadow-xl overflow-hidden transition-all"
            >
              <div
                onClick={() => toggleExpand(q.id)}
                className="cursor-pointer flex items-center justify-between p-5 hover:bg-slate-900/40 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0 pr-4">
                  <span className="rounded-lg bg-blue-600/10 border border-blue-500/20 px-2.5 py-1 text-[11px] font-bold text-blue-400 shrink-0">
                    {q.category}
                  </span>
                  <h3 className="text-sm font-bold text-white leading-snug">{q.question}</h3>
                </div>

                <div className="text-slate-400 shrink-0">
                  {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-800/80 bg-slate-950/40 p-6 space-y-4 animate-in fade-in">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 block mb-2">
                      💡 Model Answer & Best Practice Structure
                    </span>
                    <p className="text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {q.modelAnswer}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 block mb-2">
                      Key Evaluation Rubric Points
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {q.keyPoints.map((pt, i) => (
                        <span
                          key={i}
                          className="flex items-center gap-1 rounded-md bg-slate-900 border border-slate-800 px-2.5 py-1 text-[11px] text-slate-300"
                        >
                          <CheckCircle2 className="h-3 w-3 text-blue-400" />
                          {pt}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
