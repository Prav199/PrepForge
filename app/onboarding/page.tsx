'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  GraduationCap,
  Target,
  Code2,
  Brain,
  FileText,
  Upload,
  Plus,
  Trash2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  // Form State
  const [academic, setAcademic] = useState({
    college: 'National Institute of Technology',
    degree: 'B.Tech',
    branch: 'Computer Science and Engineering',
    gradYear: 2026,
    cgpa: 8.5,
    backlogs: 0,
  });

  const [career, setCareer] = useState({
    targetRole: 'Backend Developer',
    preferredDomain: 'Distributed Systems & Cloud',
    targetCompanies: ['Google', 'Amazon', 'Microsoft'],
    preferredLocation: 'Bengaluru / Hyderabad / Remote',
    expectedPackage: '16-22 LPA',
  });

  const [skills, setSkills] = useState<Array<{ name: string; category: string; proficiency: 'Beginner' | 'Intermediate' | 'Advanced' }>>([
    { name: 'Data Structures & Algorithms', category: 'Core CS', proficiency: 'Intermediate' },
    { name: 'TypeScript', category: 'Languages', proficiency: 'Advanced' },
    { name: 'Node.js', category: 'Frameworks', proficiency: 'Intermediate' },
    { name: 'React', category: 'Frameworks', proficiency: 'Advanced' },
    { name: 'PostgreSQL', category: 'Databases', proficiency: 'Intermediate' },
    { name: 'Docker', category: 'Cloud', proficiency: 'Beginner' },
  ]);

  const [newSkillName, setNewSkillName] = useState('');

  const [prep, setPrep] = useState({
    dsaExp: 'Intermediate (60+ problems)',
    problemsSolved: 65,
    devExp: 'Intermediate (Built 3+ fullstack projects)',
    projectsCount: 3,
    internships: '1 Software Engineering Internship (3 months)',
    interviewExp: 'Attempted 3 mock interviews',
  });

  const [resumeText, setResumeText] = useState(
    `Praveen Kumar - Software & Backend Engineer. Skills: TypeScript, React, Node.js, Express, PostgreSQL, Prisma, C++, DSA. Projects: E-Commerce Microservices Platform (React, Node.js, Docker, Stripe), Realtime Collaborative Editor (WebSockets, Redis). Experience: SDE Intern at CloudScale.`
  );
  const [resumeFileName, setResumeFileName] = useState('Praveen_Kumar_Resume.pdf');

  const addSkill = () => {
    if (!newSkillName.trim()) return;
    setSkills((prev) => [
      ...prev,
      { name: newSkillName.trim(), category: 'Languages', proficiency: 'Intermediate' },
    ]);
    setNewSkillName('');
  };

  const removeSkill = (index: number) => {
    setSkills((prev) => prev.filter((_, i) => i !== index));
  };

  const updateSkillProficiency = (index: number, prof: 'Beginner' | 'Intermediate' | 'Advanced') => {
    setSkills((prev) =>
      prev.map((s, i) => (i === index ? { ...s, proficiency: prof } : s))
    );
  };

  const handleFinishOnboarding = async () => {
    setIsLoading(true);
    try {
      const payload = {
        college: academic.college,
        degree: academic.degree,
        branch: academic.branch,
        gradYear: academic.gradYear,
        cgpa: academic.cgpa,
        backlogs: academic.backlogs,
        targetRole: career.targetRole,
        preferredDomain: career.preferredDomain,
        targetCompanies: career.targetCompanies,
        preferredLocation: career.preferredLocation,
        expectedPackage: career.expectedPackage,
        skills,
        dsaExp: prep.dsaExp,
        problemsSolved: prep.problemsSolved,
        devExp: prep.devExp,
        projectsCount: prep.projectsCount,
        internships: prep.internships,
        interviewExp: prep.interviewExp,
        resumeText,
        resumeFileName,
      };

      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        router.push('/dashboard');
      } else {
        alert(data.error || 'Failed to complete onboarding');
      }
    } catch (err) {
      console.error(err);
      alert('Error during onboarding setup');
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    { num: 1, title: 'Academic Profile', icon: GraduationCap },
    { num: 2, title: 'Career Goals', icon: Target },
    { num: 3, title: 'Technical Skills', icon: Code2 },
    { num: 4, title: 'Prep Level', icon: Brain },
    { num: 5, title: 'Resume Scan', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col justify-between py-10 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-3xl">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold text-white">PrepAI Wizard</span>
          </div>
          <p className="text-xs text-slate-400">Step {currentStep} of 5 — Setting up your personalized placement system</p>
        </div>

        {/* Step Progress Tracker */}
        <div className="mb-8 grid grid-cols-5 gap-2">
          {steps.map((s) => (
            <div key={s.num} className="text-center">
              <div
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  currentStep >= s.num ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-slate-800'
                )}
              />
              <span
                className={cn(
                  'hidden sm:block text-[11px] font-semibold mt-2 transition-colors',
                  currentStep === s.num ? 'text-blue-400' : currentStep > s.num ? 'text-slate-300' : 'text-slate-600'
                )}
              >
                {s.title}
              </span>
            </div>
          ))}
        </div>

        {/* Main Wizard Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
          {/* Step 1: Academic Profile */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="border-b border-slate-800/80 pb-3">
                <h2 className="text-lg font-bold text-white">Step 1 — Academic Profile</h2>
                <p className="text-xs text-slate-400">Tell us about your educational background and metrics</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">College / University</label>
                  <input
                    type="text"
                    value={academic.college}
                    onChange={(e) => setAcademic({ ...academic, college: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Degree Program</label>
                  <input
                    type="text"
                    value={academic.degree}
                    onChange={(e) => setAcademic({ ...academic, degree: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Branch / Major</label>
                  <input
                    type="text"
                    value={academic.branch}
                    onChange={(e) => setAcademic({ ...academic, branch: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Graduation Year</label>
                  <select
                    value={academic.gradYear}
                    onChange={(e) => setAcademic({ ...academic, gradYear: Number(e.target.value) })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value={2025}>2025</option>
                    <option value={2026}>2026</option>
                    <option value={2027}>2027</option>
                    <option value={2028}>2028</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">CGPA / GPA (out of 10)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={academic.cgpa}
                    onChange={(e) => setAcademic({ ...academic, cgpa: parseFloat(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Active Backlogs</label>
                  <input
                    type="number"
                    value={academic.backlogs}
                    onChange={(e) => setAcademic({ ...academic, backlogs: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Career Goal */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="border-b border-slate-800/80 pb-3">
                <h2 className="text-lg font-bold text-white">Step 2 — Career Goals</h2>
                <p className="text-xs text-slate-400">Define your target roles and dream companies</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Target Primary Role</label>
                  <select
                    value={career.targetRole}
                    onChange={(e) => setCareer({ ...career, targetRole: e.target.value })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Software Engineer">Software Engineer (General SDE)</option>
                    <option value="Backend Developer">Backend Developer</option>
                    <option value="Full Stack Developer">Full Stack Developer</option>
                    <option value="Frontend Developer">Frontend Developer</option>
                    <option value="Data Analyst">Data Analyst</option>
                    <option value="ML / Data Scientist">ML / Data Scientist</option>
                    <option value="DevOps / Cloud Engineer">DevOps / Cloud Engineer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Preferred Domain</label>
                  <input
                    type="text"
                    value={career.preferredDomain}
                    onChange={(e) => setCareer({ ...career, preferredDomain: e.target.value })}
                    placeholder="e.g. Distributed Systems, FinTech, AI"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Expected Package Range</label>
                  <input
                    type="text"
                    value={career.expectedPackage}
                    onChange={(e) => setCareer({ ...career, expectedPackage: e.target.value })}
                    placeholder="e.g. 14-22 LPA"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Preferred Location</label>
                  <input
                    type="text"
                    value={career.preferredLocation}
                    onChange={(e) => setCareer({ ...career, preferredLocation: e.target.value })}
                    placeholder="Bengaluru / Hyderabad / Remote"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Technical Skills */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="border-b border-slate-800/80 pb-3">
                <h2 className="text-lg font-bold text-white">Step 3 — Technical Skills</h2>
                <p className="text-xs text-slate-400">Add your skills and self-assessed proficiency levels</p>
              </div>

              {/* Add Skill Bar */}
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="e.g. Redis, Kubernetes, C++, Next.js..."
                  onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addSkill}
                  className="flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  <Plus className="h-4 w-4" /> Add
                </button>
              </div>

              {/* Skills List */}
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {skills.map((skill, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 p-3"
                  >
                    <span className="text-sm font-semibold text-white">{skill.name}</span>
                    <div className="flex items-center gap-2">
                      <select
                        value={skill.proficiency}
                        onChange={(e) =>
                          updateSkillProficiency(
                            index,
                            e.target.value as 'Beginner' | 'Intermediate' | 'Advanced'
                          )
                        }
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-blue-300 focus:outline-none"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeSkill(index)}
                        className="rounded-lg p-1 text-slate-500 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4: Preparation Level */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="border-b border-slate-800/80 pb-3">
                <h2 className="text-lg font-bold text-white">Step 4 — Preparation Level</h2>
                <p className="text-xs text-slate-400">Calibrate your baseline problem-solving and project exposure</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">DSA Problems Solved</label>
                  <input
                    type="number"
                    value={prep.problemsSolved}
                    onChange={(e) => setPrep({ ...prep, problemsSolved: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Portfolio Projects Count</label>
                  <input
                    type="number"
                    value={prep.projectsCount}
                    onChange={(e) => setPrep({ ...prep, projectsCount: parseInt(e.target.value) || 0 })}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Internship Experience</label>
                  <input
                    type="text"
                    value={prep.internships}
                    onChange={(e) => setPrep({ ...prep, internships: e.target.value })}
                    placeholder="e.g. 1 SDE internship at Startup or None"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Interview Experience</label>
                  <input
                    type="text"
                    value={prep.interviewExp}
                    onChange={(e) => setPrep({ ...prep, interviewExp: e.target.value })}
                    placeholder="e.g. Attempted 2 mock interviews, 1 on-campus test"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Resume */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="border-b border-slate-800/80 pb-3">
                <h2 className="text-lg font-bold text-white">Step 5 — Resume Scan & Verification</h2>
                <p className="text-xs text-slate-400">Upload or paste your resume text for immediate 8-factor AI analysis</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Resume File Name</label>
                <input
                  type="text"
                  value={resumeFileName}
                  onChange={(e) => setResumeFileName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-sm text-white focus:border-blue-500 focus:outline-none mb-3"
                />

                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Resume Text Content</label>
                <textarea
                  rows={6}
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste the raw text of your resume here..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none font-mono leading-relaxed"
                />
              </div>

              <div className="rounded-xl border border-blue-500/20 bg-blue-950/20 p-3.5 text-xs text-blue-300 flex items-start gap-2.5">
                <Sparkles className="h-4 w-4 shrink-0 text-blue-400 mt-0.5" />
                <span>Upon clicking Finish, PrepAI will analyze your resume against ATS benchmarks, compute your Placement Readiness Score, and build your tailored study roadmap!</span>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between border-t border-slate-800/80 pt-6 mt-6">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((c) => c - 1)}
                className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" /> Previous
              </button>
            ) : (
              <div />
            )}

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={() => setCurrentStep((c) => c + 1)}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-500 transition-all"
              >
                Next Step <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishOnboarding}
                disabled={isLoading}
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-500/20 hover:opacity-95 active:scale-95 disabled:opacity-50 transition-all"
              >
                {isLoading ? 'Generating Roadmap...' : 'Finish & Go To Dashboard'} <CheckCircle2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
