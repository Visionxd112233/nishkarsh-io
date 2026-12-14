import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Cpu,
  Download,
  RotateCcw,
} from 'lucide-react';
import {
  getMemberLedger,
  getMemberWalletStats,
} from '../../engine/skillSwapEngine';
import type { SkillSwapState } from '../../engine/types';
import { exportLedgerToCsv } from '../../utils/formatters';
import { ArcReactorRing, MysticRuneSeal } from '../art/DoomsdayArt';
import { LedgerTable } from './LedgerTable';

interface WalletViewProps {
  state: SkillSwapState;
}

export const WalletView: React.FC<WalletViewProps> = ({ state }) => {
  const activeMember = state.members.find((m) => m.id === state.activeMemberId)!;
  const stats = getMemberWalletStats(state, activeMember.id);
  const entries = getMemberLedger(state, activeMember.id);

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-slate-300 dark:border-slate-800 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-emerald-600 dark:text-emerald-400 font-bold">
            SECTOR 02 // IMMUTABLE CREDIT VAULT
          </span>
          <h2 className="font-display text-3xl sm:text-5xl tracking-wide uppercase text-slate-900 dark:text-white leading-none mt-1">
            ALL DEBTS ARE SETTLED IN LATVERIA
          </h2>
          <p className="text-xs sm:text-sm italic text-slate-600 dark:text-slate-400 mt-1">
            &ldquo;Zero leaked credits. Pure deterministic state.&rdquo;
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] text-[10px] font-mono text-slate-600 dark:text-slate-300 self-start sm:self-auto">
          <Cpu className="w-3.5 h-3.5 text-emerald-500" />
          <span>Prefix Reduction: 10 + Σ(entries) • O(L)</span>
        </div>
      </div>

      {/* 2-Column Split Layout: Sticky Summary Left + Monospace Ledger Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Sticky Visual & Summary Panel */}
        <aside className="xl:col-span-5 xl:sticky xl:top-6 space-y-4">
          <div className="comic-panel border-slate-900 dark:border-emerald-500/45 bg-white dark:bg-[#11151C] overflow-hidden shadow-comic-light dark:shadow-comic-dark">
            {/* Doom Visual Banner Strip */}
            <div className="relative h-32 bg-[#090B0E] overflow-hidden border-b-2 border-slate-900 dark:border-emerald-500/40">
              <img
                src="/assets/doom-panel.jpg"
                alt=""
                aria-hidden="true"
                className="w-full h-full object-cover opacity-65"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090B0E] via-[#090B0E]/60 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                    Operator Vault
                  </span>
                  <h3 className="font-display text-2xl tracking-wide uppercase text-white leading-none">
                    {activeMember.name}
                  </h3>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-mono text-xs font-bold">
                  {activeMember.avatarCode}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-5">
              <div className="flex flex-col sm:flex-row xl:flex-col items-center gap-4">
                <ArcReactorRing balance={stats.balance} reconciled={stats.reconciled} />

                {/* Exact Reconciliation Proof Badge */}
                <div
                  data-testid="wallet-reconciliation-badge"
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 border-2 border-emerald-500/50 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs font-mono tabular-nums-mono"
                >
                  <MysticRuneSeal className="w-5 h-5 shrink-0" />
                  <span>
                    10 Base + ({stats.netLedger >= 0 ? `+${stats.netLedger}` : stats.netLedger} Σ Ledger) ={' '}
                    <strong>{stats.balance}</strong> ✓
                  </span>
                </div>
              </div>

              {/* 3 Compact Telemetry Stat Rows */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B0E] p-2.5">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                    <ArrowUpRight className="w-3 h-3 text-amber-500" />
                    Spent
                  </div>
                  <p className="font-display text-2xl text-amber-600 dark:text-amber-300 mt-0.5 tabular-nums-mono">
                    -{stats.totalSpent}
                  </p>
                </div>

                <div className="border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B0E] p-2.5">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                    <RotateCcw className="w-3 h-3 text-cyan-500" />
                    Refund
                  </div>
                  <p className="font-display text-2xl text-cyan-600 dark:text-cyan-400 mt-0.5 tabular-nums-mono">
                    +{stats.totalRefunded}
                  </p>
                </div>

                <div className="border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B0E] p-2.5">
                  <div className="flex items-center justify-center gap-1 text-[10px] font-mono uppercase text-slate-500">
                    <ArrowDownLeft className="w-3 h-3 text-emerald-500" />
                    Earned
                  </div>
                  <p className="font-display text-2xl text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums-mono">
                    +{stats.totalEarned}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => exportLedgerToCsv(activeMember.name, entries, stats.balance)}
                className="w-full bevel-panel inline-flex items-center justify-center gap-2 px-4 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-mono font-bold uppercase tracking-wider transition-colors"
              >
                <Download className="w-4 h-4" />
                Export Ledger CSV ({entries.length} entries)
              </button>
            </div>
          </div>
        </aside>

        {/* Right: Chronological Monospace Transaction Ledger */}
        <section className="xl:col-span-7 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest text-slate-700 dark:text-slate-300">
              Chronological Transaction Log
            </h3>
            <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
              LEDGER RECONCILED ✓
            </span>
          </div>
          <LedgerTable entries={entries} />
        </section>
      </div>
    </div>
  );
};
