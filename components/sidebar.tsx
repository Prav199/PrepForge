'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Code2,
  BookOpen,
  Mic,
  Calendar,
  Layers,
  Kanban,
  Building2,
  User,
  Settings,
  ShieldAlert,
  Sparkles,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SidebarProps {
  userRole?: string;
  onLogout?: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export function Sidebar({ userRole = 'STUDENT', onLogout, isOpenMobile = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Resume Analyzer', href: '/resume', icon: FileText, badge: 'AI' },
    { label: 'Jobs & Matching', href: '/jobs', icon: Briefcase },
    { label: 'DSA Tracker', href: '/dsa', icon: Code2, badge: 'Coach' },
    { label: 'AI Mock Interview', href: '/mock-interview', icon: Mic, badge: 'Live' },
    { label: 'Interview Prep', href: '/interview-prep', icon: BookOpen },
    { label: 'Study Roadmap', href: '/study-plan', icon: Calendar, badge: 'Adaptive' },
    { label: 'Skill Gap Matrix', href: '/skills', icon: Layers },
    { label: 'Application Tracker', href: '/applications', icon: Kanban },
    { label: 'Company Hub', href: '/companies', icon: Building2 },
    { label: 'My Profile', href: '/profile', icon: User },
    { label: 'Settings', href: '/settings', icon: Settings },
  ];

  if (userRole === 'ADMIN') {
    navItems.push({ label: 'Admin Portal', href: '/admin', icon: ShieldAlert, badge: 'Admin' });
  }

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col border-r border-slate-800 bg-[#0c1222] transition-transform duration-300 ease-in-out lg:translate-x-0',
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800/80">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-lg shadow-blue-500/25">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                Prep<span className="text-blue-500">AI</span>
              </span>
              <span className="text-[10px] font-medium tracking-wider text-slate-400 uppercase block -mt-1">
                Career SaaS
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
            Placement Workflows
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCloseMobile}
                className={cn(
                  'group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/20 to-indigo-600/10 text-blue-400 border border-blue-500/30 shadow-sm'
                    : 'text-slate-200 hover:bg-slate-800/60 hover:text-white'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-4 w-4 transition-colors',
                      isActive ? 'text-blue-400' : 'text-slate-300 group-hover:text-slate-100'
                    )}
                  />
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide',
                        item.badge === 'Admin'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : isActive
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="h-3.5 w-3.5 text-blue-400" />}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-rose-500/10 hover:text-rose-400 transition-colors"
          >
            <LogOut className="h-4 w-4 text-slate-300" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
