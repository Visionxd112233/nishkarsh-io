import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Calendar,
  Clock,
  Coins,
  User,
  X,
} from 'lucide-react';
import {
  getActiveLearnerBookings,
  getMemberBalance,
} from '../../engine/skillSwapEngine';
import type {
  Booking,
  EngineResult,
  SkillOffer,
  SkillSwapState,
} from '../../engine/types';
import { formatRelativeDelta, formatTimeRange } from '../../utils/formatters';
import { MysticRuneSeal, SpiderWebTechMesh } from '../art/DoomsdayArt';

interface BookingModalProps {
  offer: SkillOffer | null;
  state: SkillSwapState;
  now: number;
  onClose: () => void;
  onBookSlot: (offerId: string, slotId: string) => EngineResult<Booking>;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  offer,
  state,
  now,
  onClose,
  onBookSlot,
}) => {
  const [errorBanner, setErrorBanner] = useState<{
    title: string;
    message: string;
  } | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setErrorBanner(null);
    setConfirmedBooking(null);
  }, [offer?.id, state.activeMemberId]);

  if (!offer) return null;

  const liveOffer = state.offers.find((o) => o.id === offer.id) ?? offer;
  const mentor = state.members.find((m) => m.id === liveOffer.mentorId)!;
  const balance = getMemberBalance(state, state.activeMemberId);
  const activeBookings = getActiveLearnerBookings(state, state.activeMemberId);
  const isOwnOffer = liveOffer.mentorId === state.activeMemberId;

  const sortedSlots = [...liveOffer.slots].sort((a, b) => a.startTime - b.startTime);

  const handleAttemptBook = (slotId: string) => {
    const res = onBookSlot(liveOffer.id, slotId);
    if (!res.ok) {
      setErrorBanner({ title: res.title, message: res.error });
      return;
    }
    setErrorBanner(null);
    setConfirmedBooking(res.data);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto comic-panel border-emerald-500/60 bg-white dark:bg-[#0B0E14] text-slate-900 dark:text-slate-100 shadow-comic-dark halftone-bg">
        <SpiderWebTechMesh className="absolute top-0 right-0 w-44 h-44 opacity-15 pointer-events-none" />

        <div className="relative flex items-start justify-between gap-4 p-5 border-b-2 border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#11151C]/95">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
              5-GATE ESCROW TERMINAL
            </span>
            <h2
              id="booking-modal-title"
              className="font-display text-2xl sm:text-3xl tracking-wide uppercase mt-0.5"
            >
              {liveOffer.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-emerald-500" />
                Mentor: <strong className="text-slate-900 dark:text-slate-200">{mentor.name}</strong>
              </span>
              <span className="inline-flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5" />
                {liveOffer.durationMinutes} min
              </span>
              <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-600 dark:text-amber-300">
                <Coins className="w-3.5 h-3.5" />
                {liveOffer.creditCost} credits
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 border-2 border-slate-300 dark:border-slate-700 hover:border-rose-500 transition-colors"
            aria-label="Close booking modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3 border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#11151C] p-3 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block font-mono text-[10px] uppercase">
                Your Wallet Balance
              </span>
              <span
                className={`text-base font-bold font-mono tabular-nums-mono ${
                  balance < liveOffer.creditCost
                    ? 'text-rose-500'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {balance} credits
              </span>
            </div>
            <div>
              <span className="text-slate-500 dark:text-slate-400 block font-mono text-[10px] uppercase">
                Active Learner Cap
              </span>
              <span
                className={`text-base font-bold font-mono tabular-nums-mono ${
                  activeBookings.length >= 3
                    ? 'text-rose-500'
                    : 'text-cyan-600 dark:text-cyan-400'
                }`}
              >
                {activeBookings.length} / 3 booked
              </span>
            </div>
          </div>

          {errorBanner && (
            <div
              role="alert"
              data-testid="booking-error-banner"
              className="flex items-start gap-3 border-2 border-rose-500 bg-rose-500/10 p-3.5 text-rose-800 dark:text-rose-200 shadow-comic-crimson"
            >
              <AlertOctagon className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  {errorBanner.title}
                </p>
                <p className="text-sm font-medium mt-0.5">{errorBanner.message}</p>
              </div>
            </div>
          )}

          {confirmedBooking ? (
            <div
              data-testid="booking-confirmation"
              className="border-2 border-emerald-500 bg-emerald-500/10 p-5 text-center space-y-3"
            >
              <div className="flex justify-center">
                <MysticRuneSeal className="w-12 h-12" />
              </div>
              <div>
                <p className="text-xs font-mono font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
                  DOOM APPROVES // Booking Confirmed
                </p>
                <p className="font-display text-4xl tracking-wider tabular-nums-mono mt-1 text-slate-900 dark:text-white">
                  {confirmedBooking.id}
                </p>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {formatTimeRange(confirmedBooking.startTime, confirmedBooking.endTime)}
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/90 dark:bg-[#090B0E] border border-emerald-500/40 text-xs font-mono">
                <span>-{confirmedBooking.creditCost} cr locked in escrow</span>
                <span>•</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  New Balance: {balance} cr
                </span>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="bevel-panel px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-mono font-bold uppercase transition-colors"
                >
                  Return to Exchange
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                  Select Time Slot (Next 7 Days)
                </h3>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  All 5 guards active
                </span>
              </div>

              <div className="space-y-2">
                {sortedSlots.map((slot) => {
                  const isTaken = slot.bookingId !== null;
                  const isPast = slot.startTime <= now;
                  const hasOverlap = activeBookings.some(
                    (b) => slot.startTime < b.endTime && b.startTime < slot.endTime
                  );
                  const lowCredits = balance < liveOffer.creditCost;

                  const tags: { label: string; tone: string }[] = [];
                  if (isOwnOffer)
                    tags.push({
                      label: 'Your Offer',
                      tone: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40',
                    });
                  if (isTaken)
                    tags.push({
                      label: 'Taken',
                      tone: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/40',
                    });
                  if (isPast)
                    tags.push({
                      label: 'Past',
                      tone: 'bg-slate-500/15 text-slate-600 dark:text-slate-400 border-slate-500/40',
                    });
                  if (!isOwnOffer && !isTaken && !isPast && activeBookings.length >= 3)
                    tags.push({
                      label: '3/3 Limit',
                      tone: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/40',
                    });
                  if (!isOwnOffer && !isTaken && !isPast && hasOverlap)
                    tags.push({
                      label: 'Overlap',
                      tone: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/40',
                    });
                  if (!isOwnOffer && !isTaken && !isPast && lowCredits)
                    tags.push({
                      label: 'Low Credits',
                      tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40',
                    });

                  const isCleanOpen = tags.length === 0;

                  return (
                    <div
                      key={slot.id}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-2 p-3 transition-colors ${
                        isCleanOpen
                          ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-400'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#11151C]/80'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white tabular-nums-mono">
                          {formatTimeRange(slot.startTime, slot.endTime)}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            {formatRelativeDelta(slot.startTime, now)}
                          </span>
                          {isCleanOpen ? (
                            <span className="px-1.5 py-0.5 text-[10px] font-mono uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                              Open Slot
                            </span>
                          ) : (
                            tags.map((tag) => (
                              <span
                                key={tag.label}
                                className={`px-1.5 py-0.5 text-[10px] font-mono uppercase border ${tag.tone}`}
                              >
                                {tag.label}
                              </span>
                            ))
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAttemptBook(slot.id)}
                        className={`bevel-panel shrink-0 px-3.5 py-2 text-xs font-mono font-bold uppercase transition-all ${
                          isCleanOpen
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                            : 'bg-slate-200 dark:bg-slate-800 hover:bg-rose-500/20 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {isCleanOpen ? `Book (${liveOffer.creditCost} cr)` : 'Attempt Booking'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
