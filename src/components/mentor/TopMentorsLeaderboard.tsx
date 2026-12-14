import React from 'react';
import { Award, Crown, Star } from 'lucide-react';
import { getTopMentorsLeaderboard } from '../../engine/skillSwapEngine';
import type { SkillSwapState } from '../../engine/types';

interface TopMentorsLeaderboardProps {
  state: SkillSwapState;
}

export const TopMentorsLeaderboard: React.FC<TopMentorsLeaderboardProps> = ({
  state,
}) => {
  const leaders = getTopMentorsLeaderboard(state);
  const first = leaders[0];
  const second = leaders[1];
  const third = leaders[2];
  const rest = leaders.slice(3);

  const renderPodiumCard = (
    entry: (typeof leaders)[number] | undefined,
    rank: 1 | 2 | 3
  ) => {
    if (!entry) return null;
    const isYou = entry.member.id === state.activeMemberId;

    const orderClass =
      rank === 1
        ? 'md:order-2 border-amber-400 bg-gradient-to-b from-amber-500/15 via-[#11151C] to-[#090B0E] md:-mt-4 shadow-comic-dark'
        : rank === 2
        ? 'md:order-1 border-emerald-500/50 bg-[#11151C]'
        : 'md:order-3 border-rose-500/50 bg-[#11151C]';

    const rankTag =
      rank === 1 ? (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-400 text-slate-950 text-[10px] font-mono font-bold uppercase">
          <Crown className="w-3 h-3" />
          #1 SOVEREIGN
        </span>
      ) : rank === 2 ? (
        <span className="px-2 py-0.5 bg-emerald-500 text-slate-950 text-[10px] font-mono font-bold uppercase">
          #2 VANGUARD
        </span>
      ) : (
        <span className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-mono font-bold uppercase">
          #3 SENTINEL
        </span>
      );

    return (
      <div
        className={`comic-panel p-4 flex flex-col justify-between gap-3 text-white ${orderClass}`}
      >
        <div className="flex items-center justify-between gap-2">
          {rankTag}
          <span className="px-2 py-0.5 bg-slate-800 font-mono text-[11px] font-bold text-slate-200">
            {entry.member.avatarCode}
          </span>
        </div>

        <div>
          <p className="font-display text-2xl tracking-wide uppercase leading-tight truncate">
            {entry.member.name}
          </p>
          <p className="text-[11px] text-slate-400 truncate">
            {entry.member.major}
            {isYou ? ' • (YOU)' : ''}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-800 text-center font-mono tabular-nums-mono">
          <div className="bg-[#090B0E] p-1.5">
            <span className="text-[9px] text-slate-400 block">DONE</span>
            <span className="text-sm font-bold text-emerald-400">
              {entry.completedSessions}
            </span>
          </div>
          <div className="bg-[#090B0E] p-1.5">
            <span className="text-[9px] text-slate-400 block">EARNED</span>
            <span className="text-sm font-bold text-amber-300">
              +{entry.totalCreditsEarned}
            </span>
          </div>
          <div className="bg-[#090B0E] p-1.5">
            <span className="text-[9px] text-slate-400 block">RATING</span>
            <span className="text-sm font-bold text-white inline-flex items-center justify-center gap-0.5">
              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              {entry.averageRating !== null ? entry.averageRating.toFixed(1) : 'New'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="comic-panel border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151C] p-5 shadow-comic-light dark:shadow-comic-dark space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-2 border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-400" />
          <h3 className="font-display text-2xl sm:text-3xl tracking-wide uppercase text-slate-900 dark:text-white leading-none">
            KNEEL BEFORE THE TOP MENTORS
          </h3>
        </div>
        <span className="text-[10px] font-mono uppercase px-2 py-1 bg-slate-100 dark:bg-[#090B0E] border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300">
          Multi-Key Rank: Done → Rating → Earned
        </span>
      </div>

      {/* Top 3 Dramatic Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 items-stretch">
        {renderPodiumCard(first, 1)}
        {renderPodiumCard(second, 2)}
        {renderPodiumCard(third, 3)}
      </div>

      {/* Remaining Ranks */}
      {rest.length > 0 && (
        <div className="space-y-2 pt-1">
          {rest.map((entry, idx) => (
            <div
              key={entry.member.id}
              className="flex items-center justify-between gap-3 px-3.5 py-2.5 border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B0E] text-xs"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-2 py-0.5 bg-slate-200 dark:bg-slate-800 font-mono font-bold text-slate-700 dark:text-slate-300">
                  #{idx + 4}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate">
                    {entry.member.name}
                    {entry.member.id === state.activeMemberId && (
                      <span className="ml-1.5 text-[10px] font-mono text-emerald-500">
                        (You)
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {entry.activeOffers} offers • +{entry.totalCreditsEarned} cr earned
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums-mono">
                <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  {entry.averageRating !== null
                    ? entry.averageRating.toFixed(1)
                    : 'New'}
                </span>
                <span className="px-2 py-0.5 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                  {entry.completedSessions} done
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
