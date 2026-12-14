import React from 'react';
import { Cpu } from 'lucide-react';
import type {
  Booking,
  CreateOfferInput,
  EngineResult,
  SkillOffer,
  SkillSwapState,
} from '../../engine/types';
import { CreateOfferForm } from './CreateOfferForm';
import { IncomingBookingsList } from './IncomingBookingsList';
import { TopMentorsLeaderboard } from './TopMentorsLeaderboard';

interface MentorDeskViewProps {
  state: SkillSwapState;
  now: number;
  onCreateOffer: (input: CreateOfferInput) => EngineResult<SkillOffer>;
  onCompleteBooking: (bookingId: string) => EngineResult<Booking>;
}

export const MentorDeskView: React.FC<MentorDeskViewProps> = ({
  state,
  now,
  onCreateOffer,
  onCompleteBooking,
}) => {
  return (
    <div className="space-y-6">
      {/* Doom Mentor Desk Banner */}
      <section className="relative overflow-hidden comic-panel border-slate-900 dark:border-emerald-500/45 bg-[#090B0E] text-white shadow-comic-light dark:shadow-comic-dark">
        <img
          src="/assets/doom-panel.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090B0E] via-[#090B0E]/85 to-emerald-950/35" />
        <div className="absolute inset-0 halftone-bg opacity-35" />

        <div className="relative z-10 p-5 sm:p-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-emerald-400 font-bold">
              SECTOR 04 // MENTOR COMMAND &amp; PODIUM
            </span>
            <h2 className="font-display text-3xl sm:text-5xl tracking-wide uppercase leading-none mt-1">
              KNEEL BEFORE THE TOP MENTORS
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl">
              Publish validated teaching slots, settle completed sessions once{' '}
              <code className="font-mono text-emerald-400">now &ge; startTime</code>, and
              climb Latveria&apos;s mentor podium.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-emerald-500/40 bg-[#090B0E]/90 text-[10px] font-mono text-slate-300 self-start md:self-auto">
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span>Escrow Release Guard • Podium Sort O(M log M)</span>
          </div>
        </div>
      </section>

      {/* Podium Leaderboard */}
      <TopMentorsLeaderboard state={state} />

      {/* Lower Split: Create Offer + Incoming Queue */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-5">
          <CreateOfferForm now={now} onCreateOffer={onCreateOffer} />
        </div>
        <div className="xl:col-span-7">
          <IncomingBookingsList
            state={state}
            now={now}
            onCompleteBooking={onCompleteBooking}
          />
        </div>
      </div>
    </div>
  );
};
