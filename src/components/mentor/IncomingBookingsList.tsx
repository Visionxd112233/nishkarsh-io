import React, { useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Clock,
  Coins,
  User,
} from 'lucide-react';
import type { Booking, EngineResult, SkillSwapState } from '../../engine/types';
import { formatRelativeDelta, formatTimeRange } from '../../utils/formatters';

interface IncomingBookingsListProps {
  state: SkillSwapState;
  now: number;
  onCompleteBooking: (bookingId: string) => EngineResult<Booking>;
}

export const IncomingBookingsList: React.FC<IncomingBookingsListProps> = ({
  state,
  now,
  onCompleteBooking,
}) => {
  const [actionError, setActionError] = useState<{
    bookingId: string;
    title: string;
    message: string;
  } | null>(null);

  const incoming = state.bookings
    .filter((b) => b.mentorId === state.activeMemberId)
    .sort((a, b) => a.startTime - b.startTime);

  const handleComplete = (bookingId: string) => {
    const res = onCompleteBooking(bookingId);
    if (!res.ok) {
      setActionError({ bookingId, title: res.title, message: res.error });
      return;
    }
    setActionError(null);
  };

  return (
    <section className="comic-panel border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] p-5 shadow-comic-light dark:shadow-comic-dark space-y-4">
      <div className="flex items-center justify-between gap-2 border-b-2 border-slate-200 dark:border-slate-800 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400 font-bold">
            ESCROW SETTLEMENT QUEUE
          </span>
          <h3 className="font-display text-2xl tracking-wide uppercase text-slate-900 dark:text-white leading-none mt-0.5">
            Incoming Bookings ({incoming.length})
          </h3>
        </div>
        <span className="text-[10px] font-mono uppercase text-slate-500 dark:text-slate-400">
          Temporal Sort ↑ O(B log B)
        </span>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border-2 border-rose-500 bg-rose-500/10 p-3 text-rose-800 dark:text-rose-200"
        >
          <AlertOctagon className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-mono font-bold uppercase text-rose-600 dark:text-rose-400">
              {actionError.title} ({actionError.bookingId})
            </p>
            <p className="mt-0.5">{actionError.message}</p>
          </div>
        </div>
      )}

      {incoming.length === 0 ? (
        <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
          <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
            No incoming bookings for your skill offers yet.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Publish an offer on the left or switch to Rohan Kulkarni / Tariq Al-Mansoor to test
            settlement.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {incoming.map((booking) => {
            const offer = state.offers.find((o) => o.id === booking.offerId)!;
            const learner = state.members.find((m) => m.id === booking.learnerId)!;
            const canCompleteNow =
              booking.status === 'Booked' && now >= booking.startTime;

            return (
              <div
                key={booking.id}
                className={`border-2 border-l-4 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  canCompleteNow
                    ? 'border-emerald-500/50 border-l-emerald-500 bg-emerald-500/5'
                    : booking.status === 'Cancelled'
                    ? 'border-slate-200 dark:border-slate-800 border-l-rose-600 bg-slate-50/70 dark:bg-[#090B0E]'
                    : 'border-slate-200 dark:border-slate-800 border-l-amber-400 bg-slate-50/70 dark:bg-[#090B0E]'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      {booking.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono font-bold uppercase border ${
                        booking.status === 'Completed'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                          : booking.status === 'Cancelled'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/40'
                          : canCompleteNow
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {booking.status === 'Booked'
                        ? canCompleteNow
                          ? 'Started • Ready to Complete'
                          : `Booked (${formatRelativeDelta(booking.startTime, now)})`
                        : booking.status}
                    </span>
                  </div>

                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {offer.title}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-emerald-500" />
                      Learner: {learner.name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums-mono">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTimeRange(booking.startTime, booking.endTime)}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-600 dark:text-amber-300">
                      <Coins className="w-3.5 h-3.5" />
                      +{booking.creditCost} cr escrow
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {booking.status === 'Completed' ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      Escrow Released
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleComplete(booking.id)}
                      className={`bevel-panel px-3.5 py-2 text-xs font-mono font-bold uppercase transition-all ${
                        canCompleteNow
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-slate-200 dark:bg-slate-800 hover:bg-rose-500/20 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
