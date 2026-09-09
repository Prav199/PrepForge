'use client';

import React from 'react';
import Link from 'next/link';
import {
  Bell,
  Flame,
  Menu,
  Sparkles,
  User,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavbarProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    streak?: number;
  } | null;
  unreadCount?: number;
  onOpenNotifications: () => void;
  onOpenAssistant: () => void;
  onOpenMobileMenu: () => void;
}

export function Navbar({
  user,
  unreadCount = 0,
  onOpenNotifications,
  onOpenAssistant,
  onOpenMobileMenu,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-800 bg-[#0c1222]/80 px-4 sm:px-6 backdrop-blur-md">
      {/* Left Mobile Menu & Breadcrumbs */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
          <span className="font-semibold text-slate-200">Placement Hub</span>
          <span>/</span>
          <span className="text-blue-400 font-medium">PrepAI Workspace</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Streak Counter Pill */}
        <div className="flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-400">
          <Flame className="h-4 w-4 fill-amber-400 text-amber-400 animate-pulse" />
          <span>{user?.streak || 1} Day Streak</span>
        </div>

        {/* Global AI Assistant Trigger */}
        <button
          onClick={onOpenAssistant}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-blue-500/20 hover:opacity-95 active:scale-95 transition-all"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span className="hidden md:inline">AI Career Mentor</span>
        </button>

        {/* Notifications Bell */}
        <button
          onClick={onOpenNotifications}
          className="relative rounded-xl border border-slate-800 bg-slate-900/60 p-2 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white shadow-md">
              {unreadCount}
            </span>
          )}
        </button>

        {/* User Profile Pill */}
        <Link
          href="/profile"
          className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-1.5 pr-3 text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-slate-700 to-slate-600 text-xs font-bold text-white">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'ST'}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-none text-slate-200 flex items-center gap-1">
              {user?.name || 'Student'}
              {user?.role === 'ADMIN' && (
                <span title="Administrator">
                  <ShieldCheck className="h-3 w-3 text-rose-400" />
                </span>
              )}
            </p>
            <p className="text-[10px] text-slate-300 leading-none mt-0.5">{user?.role || 'Student'}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
