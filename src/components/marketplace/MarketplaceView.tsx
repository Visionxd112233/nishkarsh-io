import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Clock,
  Coins,
  Cpu,
  FilterX,
  Search,
  SlidersHorizontal,
  Star,
  Zap,
} from 'lucide-react';
import {
  SKILL_CATEGORIES,
  getOfferRatingStats,
  getOpenFutureSlots,
  isOfferFullyBooked,
} from '../../engine/skillSwapEngine';
import type {
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
} from '../../engine/types';
import { OfferCard } from './OfferCard';
import { RecommendedStrip } from './RecommendedStrip';

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

interface MarketplaceViewProps {
  state: SkillSwapState;
  now: number;
  onSelectOffer: (offer: SkillOffer) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  state,
  now,
  onSelectOffer,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'ALL' | SkillCategory>('ALL');
  const [level, setLevel] = useState<'ALL' | SkillLevel>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');

  const mentorMap = useMemo(
    () => new Map(state.members.map((m) => [m.id, m])),
    [state.members]
  );

  // Pick a high-signal Spotlight Mission (open, prefers non-self offer)
  const spotlightOffer = useMemo(() => {
    const openOther = state.offers.filter(
      (o) => o.mentorId !== state.activeMemberId && !isOfferFullyBooked(o, now)
    );
    const pool = openOther.length > 0 ? openOther : state.offers;
    return [...pool].sort(
      (a, b) =>
        getOfferRatingStats(b).sortScore - getOfferRatingStats(a).sortScore
    )[0];
  }, [state.offers, state.activeMemberId, now]);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = state.offers.filter((offer) => {
      if (category !== 'ALL' && offer.category !== category) return false;
      if (level !== 'ALL' && offer.level !== level) return false;
      if (q) {
        const mentor = mentorMap.get(offer.mentorId);
        const matchesTitle = offer.title.toLowerCase().includes(q);
        const matchesMentor = mentor?.name.toLowerCase().includes(q) ?? false;
        if (!matchesTitle && !matchesMentor) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
      if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
      const diff =
        getOfferRatingStats(b).sortScore - getOfferRatingStats(a).sortScore;
      if (diff !== 0) return diff;
      return a.creditCost - b.creditCost;
    });
  }, [state.offers, mentorMap, search, category, level, sortBy]);

  const hasFilters =
    search.trim() !== '' || category !== 'ALL' || level !== 'ALL';

  return (
    <div className="space-y-6">
      {/* Marvel Editorial Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-slate-300 dark:border-slate-800 pb-3">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-rose-600 dark:text-rose-400 font-bold">
            SECTOR 01 // SKILL MARKETPLACE
          </span>
          <h2 className="font-display text-3xl sm:text-5xl tracking-wide uppercase text-slate-900 dark:text-white leading-none mt-1">
            THE MULTIVERSE EXCHANGE
          </h2>
          <p className="text-xs sm:text-sm italic text-slate-600 dark:text-slate-400 mt-1">
            &ldquo;With great skills comes great leverage.&rdquo;
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] text-[10px] font-mono text-slate-600 dark:text-slate-300 self-start sm:self-auto">
          <Cpu className="w-3.5 h-3.5 text-emerald-500" />
          <span>Filter: O(N) Predicate • Sort: O(N log N) Comparator</span>
        </div>
      </div>

      {/* Bento / Editorial Top Row: Wide Spotlight Mission + Vertical Recommended Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {spotlightOffer && (
          <div className="xl:col-span-7 relative overflow-hidden comic-panel border-slate-900 dark:border-rose-500/50 bg-[#090B0E] text-white shadow-comic-light dark:shadow-comic-crimson flex flex-col justify-between min-h-[280px]">
            <img
              src="/assets/spidey-panel.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090B0E] via-[#090B0E]/85 to-rose-950/35" />
            <div className="absolute inset-0 halftone-bg opacity-35" />

            <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-between h-full gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-600 text-white text-[10px] font-mono font-bold uppercase tracking-widest">
                  <Zap className="w-3 h-3" />
                  SPOTLIGHT MISSION
                </span>
                <span className="px-2.5 py-1 bg-black/70 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono uppercase">
                  {spotlightOffer.category} • {spotlightOffer.level}
                </span>
              </div>

              <div>
                <h3 className="font-display text-3xl sm:text-4xl tracking-wide uppercase leading-none text-white">
                  {spotlightOffer.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
                  {spotlightOffer.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-white/15">
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums-mono">
                  <span className="text-slate-200 font-semibold">
                    Mentor: {mentorMap.get(spotlightOffer.mentorId)?.name}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-300">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    {spotlightOffer.durationMinutes}m
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300 font-bold">
                    <Coins className="w-3.5 h-3.5" />
                    {spotlightOffer.creditCost} cr
                  </span>
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    {getOfferRatingStats(spotlightOffer).average?.toFixed(1) ?? 'New'} •{' '}
                    {getOpenFutureSlots(spotlightOffer, now).length} open
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectOffer(spotlightOffer)}
                  className="bevel-panel inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-mono font-bold uppercase tracking-wider transition-colors"
                >
                  Open Booking Terminal
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="xl:col-span-5">
          <RecommendedStrip state={state} now={now} onSelectOffer={onSelectOffer} />
        </div>
      </div>

      {/* Tactical Search, Filters & Sort Command Strip */}
      <section className="comic-panel border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] p-4 shadow-comic-light dark:shadow-comic-dark">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-5 relative">
            <label htmlFor="market-search" className="sr-only">
              Search offers by title or mentor
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="market-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skill title or mentor name..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="market-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="market-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as 'ALL' | SkillCategory)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Categories</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="market-level" className="sr-only">
              Filter by level
            </label>
            <select
              id="market-level"
              value={level}
              onChange={(e) => setLevel(e.target.value as 'ALL' | SkillLevel)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="lg:col-span-2 relative">
            <label htmlFor="market-sort" className="sr-only">
              Sort offers
            </label>
            <ArrowUpDown className="w-3.5 h-3.5 text-emerald-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="market-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full pl-8 pr-3 py-2 text-sm bg-slate-50 dark:bg-[#090B0E] border-2 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              <option value="rating-desc">Top Rated</option>
              <option value="cost-asc">Cost: Low → High</option>
              <option value="cost-desc">Cost: High → Low</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-500" />
            SHOWING {filteredOffers.length} OF {state.offers.length} SKILL OFFERS
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('ALL');
                setLevel('ALL');
              }}
              className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 hover:underline font-mono font-bold uppercase"
            >
              <FilterX className="w-3.5 h-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Sleek Horizontal Tactical Offer Strips */}
      {filteredOffers.length === 0 ? (
        <div className="comic-panel border-dashed border-slate-300 dark:border-slate-700 p-12 text-center bg-white/70 dark:bg-[#11151C]/70">
          <p className="font-display text-2xl uppercase text-slate-800 dark:text-slate-200">
            No matching skill offers found in the vault.
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Adjust your search query, category, or level filters to inspect available mentors.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('ALL');
              setLevel('ALL');
            }}
            className="mt-4 bevel-panel px-5 py-2 bg-emerald-500 text-slate-950 text-xs font-mono font-bold uppercase hover:bg-emerald-400 transition-colors"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOffers.map((offer) => {
            const mentor = mentorMap.get(offer.mentorId)!;
            return (
              <OfferCard
                key={offer.id}
                offer={offer}
                mentor={mentor}
                activeMemberId={state.activeMemberId}
                now={now}
                onSelectOffer={onSelectOffer}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
