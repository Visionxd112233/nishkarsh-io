import React from 'react';
import { ArrowRight, Clock, Coins, Lock, Sparkles, Star, User } from 'lucide-react';
import {
  getOfferRatingStats,
  getOpenFutureSlots,
} from '../../engine/skillSwapEngine';
import type { Member, SkillOffer } from '../../engine/types';

interface OfferCardProps {
  offer: SkillOffer;
  mentor: Member;
  activeMemberId: string;
  now: number;
  onSelectOffer: (offer: SkillOffer) => void;
}

export const OfferCard: React.FC<OfferCardProps> = ({
  offer,
  mentor,
  activeMemberId,
  now,
  onSelectOffer,
}) => {
  const openSlots = getOpenFutureSlots(offer, now);
  const isFullyBooked = openSlots.length === 0;
  const isOwnOffer = offer.mentorId === activeMemberId;
  const rating = getOfferRatingStats(offer);

  const railColor = isFullyBooked
    ? 'border-l-rose-600'
    : isOwnOffer
    ? 'border-l-cyan-500'
    : 'border-l-emerald-500';

  return (
    <article
      className={`comic-panel border-slate-300 dark:border-slate-700/90 border-l-4 ${railColor} bg-white dark:bg-[#11151C] p-4 sm:p-5 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        isFullyBooked
          ? 'opacity-85'
          : 'hover:border-emerald-500/70 dark:hover:border-emerald-400/70 shadow-comic-light dark:shadow-comic-dark'
      }`}
    >
      {/* Left: Editorial Content */}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest bg-slate-900 dark:bg-slate-800 text-slate-100">
            {offer.category}
          </span>
          <span className="px-2 py-0.5 text-[10px] font-mono font-semibold uppercase border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300">
            {offer.level}
          </span>
          {isFullyBooked ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-rose-600 text-white">
              <Lock className="w-3 h-3" />
              FULLY BOOKED
            </span>
          ) : isOwnOffer ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border border-cyan-500/50">
              <Sparkles className="w-3 h-3" />
              YOUR OFFER
            </span>
          ) : null}
        </div>

        <h3 className="font-display text-2xl tracking-wide uppercase text-slate-900 dark:text-white leading-tight">
          {offer.title}
        </h3>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
          {offer.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300 pt-1">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <User className="w-3.5 h-3.5 text-emerald-500" />
            {mentor.name}
          </span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums-mono">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {offer.durationMinutes}m
          </span>
          <span className="inline-flex items-center gap-1 font-mono tabular-nums-mono">
            <Star
              className={`w-3.5 h-3.5 ${
                rating.average !== null
                  ? 'text-amber-400 fill-amber-400'
                  : 'text-slate-400'
              }`}
            />
            {rating.average !== null ? (
              <span>
                {rating.average.toFixed(1)}{' '}
                <span className="text-slate-400">({rating.count})</span>
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">New</span>
            )}
          </span>
        </div>
      </div>

      {/* Right: Tactical Action & Credit Plate */}
      <div className="sm:w-52 shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-800 pt-3 sm:pt-0 sm:pl-4">
        <div className="flex sm:flex-col items-baseline sm:items-end gap-3 sm:gap-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-300 font-mono text-xs font-bold tabular-nums-mono">
            <Coins className="w-3.5 h-3.5" />
            {offer.creditCost} CREDITS
          </span>
          <span
            className={`text-xs font-mono font-bold tabular-nums-mono ${
              isFullyBooked
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {openSlots.length} OPEN SLOT{openSlots.length === 1 ? '' : 'S'}
          </span>
        </div>

        <button
          type="button"
          disabled={isFullyBooked}
          onClick={() => onSelectOffer(offer)}
          className={`bevel-panel inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider transition-all sm:w-full ${
            isFullyBooked
              ? 'bg-slate-200 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
              : isOwnOffer
              ? 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-700 dark:text-cyan-300 border border-cyan-500/50'
              : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-hud-emerald'
          }`}
        >
          <span>{isFullyBooked ? 'LOCKED' : isOwnOffer ? 'TEST GUARD' : 'BOOK SLOT'}</span>
          {!isFullyBooked && <ArrowRight className="w-3.5 h-3.5" />}
        </button>
      </div>
    </article>
  );
};
