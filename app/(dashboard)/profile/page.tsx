'use client';

import React, { useState, useEffect } from 'react';
import {
  User,
  GraduationCap,
  Target,
  Code2,
  Save,
  CheckCircle2,
  Building2,
  Award,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import confetti from 'canvas-confetti';

export default function ProfilePage() {
  const [profileData, setProfileData] = useState<any>(null);
  const [skills, setSkills] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [branch, setBranch] = useState('');
  const [gradYear, setGradYear] = useState(2026);
  const [targetRole, setTargetRole] = useState('Backend Developer');
  const [preferredDomain, setPreferredDomain] = useState('');
  const [preferredLocation, setPreferredLocation] = useState('');
  const [expectedPackage, setExpectedPackage] = useState('');
  const [cgpa, setCgpa] = useState(8.5);
  const [backlogs, setBacklogs] = useState(0);
  const [internships, setInternships] = useState('');
  const [interviewExp, setInterviewExp] = useState('');

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch('/api/profile');
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setProfileData(data.profile);
            setSkills(data.skills || []);

            // Populate form fields
            const u = data.profile?.user;
            const p = data.profile;
            if (u) {
              setName(u.name || '');
              setCollege(u.college || '');
              setDegree(u.degree || '');
              setBranch(u.branch || '');
              setGradYear(u.gradYear || 2026);
            }
            if (p) {
              setTargetRole(p.targetRole || 'Backend Developer');
              setPreferredDomain(p.preferredDomain || '');
              setPreferredLocation(p.preferredLocation || '');
              setExpectedPackage(p.expectedPackage || '');
              setCgpa(p.cgpa || 8.5);
              setBacklogs(p.backlogs || 0);
              setInternships(p.internships || '');
              setInterviewExp(p.interviewExp || '');
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const payload = {
        name,
        college,
        degree,
        branch,
        gradYear,
        targetRole,
        preferredDomain,
        preferredLocation,
        expectedPackage,
        cgpa,
        backlogs,
        internships,
        interviewExp,
      };

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setSaveSuccess(true);
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
        setTimeout(() => setSaveSuccess(false), 4000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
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
            Student Profile
            <span className="rounded-full bg-blue-500/10 border border-blue-500/30 px-3 py-0.5 text-xs font-semibold text-blue-400">
              Verified Metrics
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Manage your academic credentials, target roles, and career parameters
          </p>
        </div>

        {saveSuccess && (
          <span className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-4 py-2 text-xs font-bold text-emerald-400 animate-in fade-in">
            <CheckCircle2 className="h-4 w-4" /> Profile Updated Successfully
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Academic Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 sm:p-8 shadow-xl space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-blue-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Academic Details</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">College / University</label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Degree Program</label>
              <input
                type="text"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Branch / Major</label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Graduation Year</label>
              <input
                type="number"
                value={gradYear}
                onChange={(e) => setGradYear(parseInt(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">CGPA / GPA</label>
              <input
                type="number"
                step="0.1"
                value={cgpa}
                onChange={(e) => setCgpa(parseFloat(e.target.value) || 0)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Career Goals Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1222] p-6 sm:p-8 shadow-xl space-y-4">
          <div className="border-b border-slate-800/80 pb-3 flex items-center gap-2">
            <Target className="h-5 w-5 text-purple-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Career Aspirations</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Target Primary Role</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              >
                <option value="Software Engineer">Software Engineer (General SDE)</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="Full Stack Developer">Full Stack Developer</option>
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Data Analyst">Data Analyst</option>
                <option value="ML Engineer">ML Engineer</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Expected Package Range</label>
              <input
                type="text"
                value={expectedPackage}
                onChange={(e) => setExpectedPackage(e.target.value)}
                placeholder="e.g. 16-24 LPA"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Preferred Domain</label>
              <input
                type="text"
                value={preferredDomain}
                onChange={(e) => setPreferredDomain(e.target.value)}
                placeholder="e.g. Distributed Systems & Cloud"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">Preferred Location</label>
              <input
                type="text"
                value={preferredLocation}
                onChange={(e) => setPreferredLocation(e.target.value)}
                placeholder="Bengaluru / Hyderabad / Remote"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-300 mb-1">Internship Experience Summary</label>
              <input
                type="text"
                value={internships}
                onChange={(e) => setInternships(e.target.value)}
                placeholder="e.g. 1 SDE internship at Startup (3 months)"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/25 hover:opacity-95 active:scale-95 disabled:opacity-50 transition-all"
          >
            <Save className="h-4 w-4" /> {isSaving ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
