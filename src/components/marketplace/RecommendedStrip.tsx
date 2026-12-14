import React from 'react';
import { ArrowUpRight, Compass, Coins, Star } from 'lucide-react';
import {
  getOfferRatingStats,
  getOpenFutureSlots,
  getRecommendedOffers,
} from '../../engine/skillSwapEngine';
import type { SkillOffer, SkillSwapState } from '../../engine/types';

interface RecommendedStripProps {
  state: SkillSwapState;
  now: number;
  onSelectOffer: (offer: SkillOffer) => void;
}

export const RecommendedStrip: React.FC<RecommendedStripProps> = ({
  state,
  now,
  onSelectOffer,
}) => {
  const recs = getRecommendedOffers(state, state.activeMemberId, now, 4);
  if (recs.length === 0) return null;

  const hasHistory = state.bookings.some(
    (b) => b.learnerId === state.activeMemberId
  );

  return (
    <section className="comic-panel border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] p-4 flex flex-col justify-between h-full shadow-comic-light dark:shadow-comic-dark">
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-emerald-500" />
            <h3 className="font-display text-xl tracking-wide uppercase text-slate-900 dark:text-white">
              Recommended for You
            </h3>
          </div>
          <span className="text-[10px] font-mono uppercase px-2 py-0.5 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
            {hasHistory ? 'Category Match' : 'Top Rated'}
          </span>
        </div>

        <div className="mt-3 space-y-2.5">
          {recs.map((offer) => {
            const mentor = state.members.find((m) => m.id === offer.mentorId)!;
            const rating = getOfferRatingStats(offer);
            const openCount = getOpenFutureSlots(offer, now).length;
            return (
              <button
                key={offer.id}
                type="button"
                onClick={() => onSelectOffer(offer)}
                className="w-full text-left border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-400 bg-slate-50 dark:bg-[#0B0E14] p-3 transition-all group flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {offer.category}
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500 dark:text-slate-400 truncate">
                      {mentor.name}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors truncate">
                    {offer.title}
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2.5 font-mono text-[11px] tabular-nums-mono">
                  <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    {rating.average !== null ? rating.average.toFixed(1) : 'New'}
                  </span>
                  <span className="px-1.5 py-0.5 bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold inline-flex items-center gap-1">
                    <Coins className="w-3 h-3" />
                    {offer.creditCost}
                  </span>
                  <span className="hidden sm:inline text-emerald-600 dark:text-emerald-400">
                    {openCount} open
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
