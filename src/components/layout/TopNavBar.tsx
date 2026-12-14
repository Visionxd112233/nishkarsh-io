import React from 'react';
import {
  Briefcase,
  CalendarCheck2,
  Coins,
  Cpu,
  Moon,
  RotateCcw,
  Store,
  Sun,
  UserCheck,
} from 'lucide-react';
import {
  getActiveLearnerBookings,
  getMemberBalance,
} from '../../engine/skillSwapEngine';
import type { SkillSwapState } from '../../engine/types';
import type { ThemeMode } from '../../utils/theme';
import { DoomFaceplateCrest } from '../art/DoomsdayArt';

export type NavTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor';

interface TopNavBarProps {
  state: SkillSwapState;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onSwitchMember: (memberId: string) => void;
  onResetDemo: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  state,
  activeTab,
  onSelectTab,
  onSwitchMember,
  onResetDemo,
  theme,
  onToggleTheme,
}) => {
  const activeMember = state.members.find((m) => m.id === state.activeMemberId)!;
  const activeBalance = getMemberBalance(state, state.activeMemberId);
  const activeSessionsCount = getActiveLearnerBookings(
    state,
    state.activeMemberId
  ).length;
  const pendingMentorCount = state.bookings.filter(
    (b) => b.mentorId === state.activeMemberId && b.status === 'Booked'
  ).length;

  const tabs: {
    id: NavTab;
    label: string;
    code: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'marketplace',
      label: 'Marketplace',
      code: '01',
      icon: <Store className="w-4 h-4" />,
    },
    {
      id: 'wallet',
      label: 'Credit Vault',
      code: '02',
      icon: <Coins className="w-4 h-4" />,
      badge: activeBalance,
    },
    {
      id: 'sessions',
      label: 'My Missions',
      code: '03',
      icon: <CalendarCheck2 className="w-4 h-4" />,
      badge: activeSessionsCount,
    },
    {
      id: 'mentor',
      label: 'Mentor Desk',
      code: '04',
      icon: <Briefcase className="w-4 h-4" />,
      badge: pendingMentorCount,
    },
  ];

  return (
    <>
      {/* DESKTOP & TABLET: Left Vertical Tactical Sidebar */}
      <aside className="hidden md:flex md:w-64 lg:w-72 shrink-0 flex-col justify-between sticky top-0 h-screen overflow-y-auto border-r-2 border-slate-300 dark:border-emerald-500/30 bg-white dark:bg-[#0B0E14] z-40 halftone-bg">
        <div className="p-4 lg:p-5 space-y-5">
          {/* Nishkarsh IO Emblem + Roll No Plate */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onSelectTab('marketplace')}
              className="w-full flex items-center gap-3 text-left group"
            >
              <DoomFaceplateCrest className="w-11 h-11 shrink-0 transition-transform group-hover:scale-105" />
              <div className="min-w-0">
                <span className="font-display text-2xl tracking-wider uppercase text-slate-900 dark:text-white leading-none block">
                  Nishkarsh IO
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 font-semibold">
                  LATVERIAN COMMAND
                </span>
              </div>
            </button>

            <div
              data-testid="navbar-roll-badge"
              className="bevel-panel px-3 py-1.5 bg-slate-900 dark:bg-emerald-500/15 border-l-4 border-emerald-500 text-emerald-300 text-xs font-mono font-bold tracking-widest flex items-center justify-between tabular-nums-mono"
            >
              <span>ROLL NO: 2601010011</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </div>

          {/* Live Wallet Credit Readout */}
          <div className="comic-panel border-slate-300 dark:border-slate-700 bg-slate-50/95 dark:bg-[#11151C]/95 p-3.5 shadow-comic-light dark:shadow-comic-dark">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span>Live Credit Core</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                RECONCILED
              </span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between">
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-4xl text-slate-900 dark:text-white leading-none tabular-nums-mono">
                  {activeBalance}
                </span>
                <span className="text-xs font-mono uppercase text-emerald-600 dark:text-emerald-400 font-bold">
                  CR
                </span>
              </div>
              <span className="text-[11px] font-mono text-rose-600 dark:text-rose-400 font-semibold tabular-nums-mono">
                {activeSessionsCount}/3 ACTIVE
              </span>
            </div>
            <div className="mt-2.5 h-1.5 w-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(8, (activeBalance / 20) * 100))}%` }}
              />
            </div>
          </div>

          {/* Operator Switcher */}
          <div className="space-y-1.5">
            <label
              htmlFor="member-switcher-desktop"
              className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
              Active Operator ({activeMember.avatarCode})
            </label>
            <select
              id="member-switcher-desktop"
              value={state.activeMemberId}
              onChange={(e) => onSwitchMember(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-[#141923] border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              {state.members.map((m) => {
                const bal = getMemberBalance(state, m.id);
                return (
                  <option key={m.id} value={m.id}>
                    {m.name} ({bal} cr)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Vertical Tactical Nav Tabs */}
          <nav aria-label="Primary Tactical Navigation" className="space-y-1.5">
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-2">
              Command Modules
            </p>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-bold uppercase tracking-wider border-l-4 transition-all ${
                    isActive
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shadow-sm'
                      : 'border-transparent hover:border-rose-500/60 bg-slate-100/70 dark:bg-[#11151C]/80 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="font-mono text-[10px] opacity-60">{tab.code}</span>
                    {tab.icon}
                    <span>{tab.label}</span>
                  </span>
                  {typeof tab.badge === 'number' && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-mono tabular-nums-mono ${
                        isActive
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Controls + DSA Telemetry */}
        <div className="p-4 lg:p-5 border-t border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/90 dark:bg-[#090B0E]/95">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] text-[11px] font-mono font-semibold text-slate-700 dark:text-amber-300 hover:border-emerald-500 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {theme === 'dark' ? 'LIGHT' : 'DARK'}
            </button>

            <button
              type="button"
              onClick={onResetDemo}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 border-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300 hover:border-rose-500 hover:text-rose-500 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              RESET
            </button>
          </div>

          <div className="px-2.5 py-2 border border-slate-300 dark:border-slate-800 bg-white/80 dark:bg-[#11151C]/90 text-[10px] font-mono text-slate-500 dark:text-slate-400 space-y-1">
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
              <Cpu className="w-3 h-3" />
              DSA ENGINE TELEMETRY
            </div>
            <p className="truncate">• Fold Ledger: O(L) | Sort: O(N log N)</p>
            <p className="truncate">• 5-Gate Guard + Interval Overlap</p>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP COMMAND BAR (<768px) */}
      <header className="md:hidden sticky top-0 z-40 border-b-2 border-slate-300 dark:border-emerald-500/30 bg-white/95 dark:bg-[#090B0E]/95 backdrop-blur-md px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('marketplace')}
              className="flex items-center gap-1.5 shrink-0"
            >
              <DoomFaceplateCrest className="w-7 h-7" />
              <span className="font-display text-lg tracking-wider uppercase text-slate-900 dark:text-white">
                Nishkarsh IO
              </span>
            </button>
            <span className="px-1.5 py-0.5 bg-slate-900 dark:bg-emerald-500/15 border border-emerald-500/50 text-emerald-300 text-[9px] font-mono font-bold tracking-wider shrink-0 tabular-nums-mono">
              ROLL NO: 2601010011
            </span>
          </div>

          <div className="flex items-center gap-1">
            <label htmlFor="member-switcher-mobile" className="sr-only">
              Active Demo Member
            </label>
            <select
              id="member-switcher-mobile"
              value={state.activeMemberId}
              onChange={(e) => onSwitchMember(e.target.value)}
              className="px-2 py-1 text-[11px] font-semibold bg-slate-100 dark:bg-[#141923] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 max-w-[118px] truncate"
            >
              {state.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({getMemberBalance(state, m.id)}c)
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle color theme"
              className="p-1.5 border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#11151C] text-slate-700 dark:text-amber-300"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              aria-label="Reset Demo"
              className="p-1.5 border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#11151C] text-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>
    </>
  );
};
