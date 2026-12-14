import React, { useState } from 'react';
import { Cpu, ShieldCheck, Terminal, Zap } from 'lucide-react';
import {
  getActiveLearnerBookings,
  getMemberBalance,
  getOpenFutureSlots,
} from '../../engine/skillSwapEngine';
import type { SkillSwapState } from '../../engine/types';
import { DoomFaceplateCrest } from '../art/DoomsdayArt';

const DOOM_QUOTES = [
  'Hell answers to Doom — and every credit answers to the ledger.',
  'In this realm, time is law. Teach one hour. Learn one hour.',
  'Not a single credit is forged. Not a single hour is stolen.',
  'Iron discipline. Mystic precision. Zero tolerance for broken rules.',
  'Chaos bows to order. Your schedule obeys the protocol.',
];

interface HeroTelemetryBannerProps {
  state: SkillSwapState;
  now: number;
  onOpenWallet: () => void;
}

export const HeroTelemetryBanner: React.FC<HeroTelemetryBannerProps> = ({
  state,
  now,
  onOpenWallet,
}) => {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const activeMember = state.members.find((m) => m.id === state.activeMemberId)!;
  const balance = getMemberBalance(state, activeMember.id);
  const activeBookings = getActiveLearnerBookings(state, activeMember.id).length;
  const openOffersCount = state.offers.filter(
    (o) => getOpenFutureSlots(o, now).length > 0
  ).length;

  return (
    <section className="relative overflow-hidden comic-panel border-slate-900 dark:border-emerald-500/45 bg-[#090B0E] text-slate-100 shadow-comic-light dark:shadow-comic-dark mb-7">
      {/* Dramatic Diagonal Comic Split Background */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        {/* Left: Doctor Doom */}
        <div className="absolute inset-0 diagonal-slash-left">
          <img
            src="/assets/doom-hero.jpg"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090B0E] via-[#090B0E]/75 to-emerald-950/55" />
        </div>

        {/* Right: Spider-Man */}
        <div className="absolute inset-0 diagonal-slash-right">
          <img
            src="/assets/spidey-hero.jpg"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center opacity-65"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#090B0E]/90 via-rose-950/45 to-[#090B0E]/80" />
        </div>

        {/* Diagonal Comic Slash Seam */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <line
            x1="58"
            y1="0"
            x2="44"
            y2="100"
            stroke="#22C55E"
            strokeWidth="0.6"
            strokeOpacity="0.85"
          />
          <line
            x1="58.6"
            y1="0"
            x2="44.6"
            y2="100"
            stroke="#E11D48"
            strokeWidth="0.45"
            strokeOpacity="0.85"
          />
        </svg>

        {/* Dark Vignette + Halftone */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/45 to-[#090B0E]/80" />
        <div className="absolute inset-0 halftone-bg opacity-45" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 p-5 sm:p-8 flex flex-col xl:flex-row xl:items-end justify-between gap-6">
        <div className="space-y-4 max-w-3xl">
          {/* Mandatory Roll No Plate + Edition Tag */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              data-testid="hero-roll-plate"
              className="bevel-panel inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#090B0E]/90 border-l-4 border-emerald-500 text-emerald-300 text-xs font-mono font-bold tracking-widest tabular-nums-mono"
            >
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              OPERATOR ID // ROLL NO: 2601010011
            </div>
            <span className="px-2.5 py-1 bg-rose-600/90 text-white text-[10px] font-mono font-bold uppercase tracking-widest">
              ISSUE #01 // NISHKARSH IO
            </span>
          </div>

          {/* Massive Marvel Headline */}
          <div>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-[64px] tracking-wide uppercase leading-[0.94] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
              HELL ANSWERS TO ME,{' '}
              <span className="text-emerald-400">FOR I AM DOOM.</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed font-medium">
              Welcome to the <strong className="text-white">Nishkarsh IO</strong> Peer
              Time-Credit Skill Exchange. Teach one hour, earn one hour—backed by
              immutable ledger accounting, 5-gate collision guards, and 2-hour escrow
              refunds.
            </p>
          </div>

          {/* Clickable Doomsday Decree Bar */}
          <button
            type="button"
            onClick={() => setQuoteIdx((i) => (i + 1) % DOOM_QUOTES.length)}
            className="w-full sm:w-auto min-w-[300px] max-w-xl text-left group flex items-center gap-3.5 border-2 border-emerald-500/45 bg-[#090B0E]/85 hover:border-emerald-400 px-3.5 py-2.5 transition-all"
            title="Click to cycle Doctor Doom's Protocol Decree"
          >
            <DoomFaceplateCrest className="w-10 h-10 shrink-0 transition-transform group-hover:scale-105" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-400 font-bold">
                  LATVERIAN DECREE [{quoteIdx + 1}/{DOOM_QUOTES.length}]
                </span>
                <span className="text-[10px] font-mono text-slate-400 group-hover:text-emerald-300">
                  Cycle ↻
                </span>
              </div>
              <p className="text-xs sm:text-sm italic text-slate-100 mt-0.5">
                &ldquo;{DOOM_QUOTES[quoteIdx]}&rdquo;
              </p>
            </div>
          </button>
        </div>

        {/* Right: Operator Telemetry & DSA Flex Strip */}
        <div className="xl:w-80 shrink-0 space-y-3">
          <div className="bevel-panel border border-slate-700/90 bg-[#0B0E14]/92 backdrop-blur-md p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Active Operator
                </p>
                <p className="text-sm font-bold text-white">{activeMember.name}</p>
              </div>
              <span className="px-2 py-1 bg-emerald-500/15 border border-emerald-500/50 font-mono text-xs font-bold text-emerald-300">
                {activeMember.avatarCode}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <button
                type="button"
                onClick={onOpenWallet}
                className="bg-[#11151C] border border-slate-700 hover:border-emerald-400 p-2 transition-colors"
              >
                <p className="text-[9px] font-mono text-slate-400">CREDITS</p>
                <p className="font-display text-2xl text-emerald-400 leading-tight tabular-nums-mono">
                  {balance}
                </p>
              </button>
              <div className="bg-[#11151C] border border-slate-700 p-2">
                <p className="text-[9px] font-mono text-slate-400">BOOKED</p>
                <p className="font-display text-2xl text-rose-400 leading-tight tabular-nums-mono">
                  {activeBookings}/3
                </p>
              </div>
              <div className="bg-[#11151C] border border-slate-700 p-2">
                <p className="text-[9px] font-mono text-slate-400">OPEN</p>
                <p className="font-display text-2xl text-amber-400 leading-tight tabular-nums-mono">
                  {openOffersCount}
                </p>
              </div>
            </div>

            <div className="pt-1 text-[10px] font-mono text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>10 Base + Σ Ledger = Exact Balance</span>
            </div>
          </div>

          {/* Unobtrusive DSA Engine Telemetry Strip */}
          <div className="border-l-4 border-rose-500 bg-[#0B0E14]/90 px-3 py-2 text-[10px] font-mono text-slate-300 space-y-0.5">
            <div className="flex items-center justify-between text-rose-400 font-bold">
              <span className="inline-flex items-center gap-1">
                <Cpu className="w-3 h-3" />
                DSA ENGINE TELEMETRY
              </span>
              <Zap className="w-3 h-3" />
            </div>
            <p className="text-slate-400">
              Interval Guard: <span className="text-emerald-400">s₁&lt;e₂ ∧ s₂&lt;e₁</span> •
              Rank: <span className="text-amber-300">O(N log N)</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
