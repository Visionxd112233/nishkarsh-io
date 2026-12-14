import React, { useMemo, useState } from 'react';
import { CalendarDays, Cpu } from 'lucide-react';
import type {
  Booking,
  BookingStatus,
  EngineResult,
  SkillOffer,
  SkillSwapState,
} from '../../engine/types';
import { formatTimeRange } from '../../utils/formatters';
import { SessionCard } from './SessionCard';

interface MySessionsViewProps {
  state: SkillSwapState;
  now: number;
  onCancel: (bookingId: string) => EngineResult<Booking>;
  onRate: (bookingId: string, stars: number) => EngineResult<SkillOffer>;
}

export const MySessionsView: React.FC<MySessionsViewProps> = ({
  state,
  now,
  onCancel,
  onRate,
}) => {
  const [filter, setFilter] = useState<'ALL' | BookingStatus>('ALL');

  const learnerBookings = useMemo(() => {
    return state.bookings
      .filter((b) => b.learnerId === state.activeMemberId)
      .sort((a, b) => a.startTime - b.startTime);
  }, [state.bookings, state.activeMemberId]);

  const upcomingBooked = useMemo(
    () => learnerBookings.filter((b) => b.status === 'Booked'),
    [learnerBookings]
  );

  const visible = useMemo(() => {
    if (filter === 'ALL') return learnerBookings;
    return learnerBookings.filter((b) => b.status === filter);
  }, [learnerBookings, filter]);

  const counts = {
    ALL: learnerBookings.length,
    Booked: learnerBookings.filter((b) => b.status === 'Booked').length,
    Completed: learnerBookings.filter((b) => b.status === 'Completed').length,
    Cancelled: learnerBookings.filter((b) => b.status === 'Cancelled').length,
  };

  return (
    <div className="space-y-6">
      {/* Spidey Cinematic Header Banner */}
      <section className="relative overflow-hidden comic-panel border-slate-900 dark:border-rose-500/45 bg-[#090B0E] text-white shadow-comic-light dark:shadow-comic-crimson">
        <img
          src="/assets/spidey-panel.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090B0E] via-[#090B0E]/85 to-rose-950/35" />
        <div className="absolute inset-0 halftone-bg opacity-35" />

        <div className="relative z-10 p-5 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-rose-400 font-bold">
              SECTOR 03 // LEARNER MISSION LOG
            </span>
            <h2 className="font-display text-3xl sm:text-5xl tracking-wide uppercase leading-none mt-1">
              SPIDER-SENSE: ACTIVE MISSIONS
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl">
              Strict FSM enforcement (<code className="font-mono text-emerald-400">Booked → Completed | Cancelled</code>)
              with real-clock 2-hour refund evaluation and single-rating verification.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-rose-500/40 bg-[#090B0E]/90 text-[10px] font-mono text-slate-300 self-start md:self-auto">
            <Cpu className="w-3.5 h-3.5 text-rose-400" />
            <span>Active Cap: {counts.Booked}/3 • 2h Refund Rule</span>
          </div>
        </div>
      </section>

      {/* Upcoming Timeline Strip */}
      {upcomingBooked.length > 0 && (
        <section className="comic-panel border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] p-4 shadow-comic-light dark:shadow-comic-dark">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4" />
              Upcoming Calendar Timeline ({upcomingBooked.length}/3 Active)
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {upcomingBooked.map((b) => {
              const offer = state.offers.find((o) => o.id === b.offerId)!;
              return (
                <div
                  key={b.id}
                  className="border-2 border-slate-200 dark:border-slate-800 border-l-4 border-l-rose-500 bg-slate-50 dark:bg-[#090B0E] p-3"
                >
                  <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400">
                    {b.id}
                  </span>
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate mt-0.5">
                    {offer.title}
                  </p>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums-mono">
                    {formatTimeRange(b.startTime, b.endTime)}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['ALL', 'Booked', 'Completed', 'Cancelled'] as const).map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 text-xs font-mono font-bold uppercase border-2 transition-all ${
                active
                  ? 'bg-rose-600 text-white border-rose-500 shadow-comic-crimson'
                  : 'bg-white dark:bg-[#11151C] text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700 hover:border-rose-500/60'
              }`}
            >
              {tab === 'ALL' ? 'All Missions' : tab}{' '}
              <span className="ml-1 opacity-80">({counts[tab]})</span>
            </button>
          );
        })}
      </div>

      {/* Session List */}
      {visible.length === 0 ? (
        <div className="comic-panel border-dashed border-slate-300 dark:border-slate-700 p-12 text-center bg-white/70 dark:bg-[#11151C]/70">
          <p className="font-display text-2xl uppercase text-slate-800 dark:text-slate-200">
            No missions under &ldquo;{filter}&rdquo;
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Explore The Multiverse Exchange to book an open slot with a peer mentor.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((booking) => {
            const offer = state.offers.find((o) => o.id === booking.offerId)!;
            const mentor = state.members.find((m) => m.id === booking.mentorId)!;
            return (
              <SessionCard
                key={booking.id}
                booking={booking}
                offer={offer}
                mentor={mentor}
                now={now}
                onCancel={onCancel}
                onRate={onRate}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
