import React from 'react';
import { ArrowDownLeft, ArrowUpRight, RotateCcw } from 'lucide-react';
import type { LedgerEntry } from '../../engine/types';
import { formatDateTime } from '../../utils/formatters';

interface LedgerTableProps {
  entries: LedgerEntry[];
}

export const LedgerTable: React.FC<LedgerTableProps> = ({ entries }) => {
  if (entries.length === 0) {
    return (
      <div className="comic-panel border-dashed border-slate-300 dark:border-slate-700 p-10 text-center bg-white/70 dark:bg-[#11151C]/70">
        <p className="font-display text-2xl uppercase text-slate-800 dark:text-slate-200">
          The vault stands silent
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Book or teach a session to record your first ledger entry. Your starting grant of 10
          credits is verified and ready for escrow.
        </p>
      </div>
    );
  }

  const badgeForType = (type: LedgerEntry['type']) => {
    if (type === 'EARNING') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40">
          <ArrowDownLeft className="w-3 h-3" />
          EARNING
        </span>
      );
    }
    if (type === 'REFUND') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40">
          <RotateCcw className="w-3 h-3" />
          REFUND
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/40">
        <ArrowUpRight className="w-3 h-3" />
        BOOKING
      </span>
    );
  };

  return (
    <div className="comic-panel border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] overflow-hidden shadow-comic-light dark:shadow-comic-dark">
      {/* Desktop Monospace Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#090B0E] text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Session / Offer</th>
              <th className="py-3 px-4">Booking ID</th>
              <th className="py-3 px-4 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80 text-sm">
            {entries.map((entry) => (
              <tr
                key={entry.id}
                className="hover:bg-slate-50 dark:hover:bg-[#151B24] transition-colors"
              >
                <td className="py-3 px-4 text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap tabular-nums-mono">
                  {formatDateTime(entry.timestamp)}
                </td>
                <td className="py-3 px-4 whitespace-nowrap">{badgeForType(entry.type)}</td>
                <td className="py-3 px-4">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {entry.offerTitle}
                  </p>
                  <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {entry.note}
                  </p>
                </td>
                <td className="py-3 px-4 font-mono text-xs text-cyan-600 dark:text-cyan-400 tabular-nums-mono">
                  {entry.bookingId}
                </td>
                <td
                  className={`py-3 px-4 text-right font-mono font-bold tabular-nums-mono whitespace-nowrap ${
                    entry.amount > 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : entry.amount < 0
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-800">
        {entries.map((entry) => (
          <div key={entry.id} className="p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              {badgeForType(entry.type)}
              <span
                className={`font-mono text-sm font-bold tabular-nums-mono ${
                  entry.amount > 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : entry.amount < 0
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500'
                }`}
              >
                {entry.amount > 0 ? `+${entry.amount}` : entry.amount} cr
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {entry.offerTitle}
            </p>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span>{entry.bookingId}</span>
              <span>{formatDateTime(entry.timestamp)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
