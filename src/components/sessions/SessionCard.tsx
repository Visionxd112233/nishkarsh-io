import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Coins,
  ShieldCheck,
  Star,
  User,
  XCircle,
} from 'lucide-react';
import { getRefundPreview } from '../../engine/skillSwapEngine';
import type {
  Booking,
  EngineResult,
  Member,
  SkillOffer,
} from '../../engine/types';
import { formatRelativeDelta, formatTimeRange } from '../../utils/formatters';

interface SessionCardProps {
  booking: Booking;
  offer: SkillOffer;
  mentor: Member;
  now: number;
  onCancel: (bookingId: string) => EngineResult<Booking>;
  onRate: (bookingId: string, stars: number) => EngineResult<SkillOffer>;
}

export const SessionCard: React.FC<SessionCardProps> = ({
  booking,
  offer,
  mentor,
  now,
  onCancel,
  onRate,
}) => {
  const [hoverStar, setHoverStar] = useState(0);
  const existingRating = offer.ratings.find((r) => r.bookingId === booking.id);
  const refundPreview = getRefundPreview(booking, now);

  const railColor =
    booking.status === 'Booked'
      ? 'border-l-cyan-500'
      : booking.status === 'Completed'
      ? 'border-l-emerald-500'
      : 'border-l-rose-600';

  const statusBadge =
    booking.status === 'Booked' ? (
      <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/40">
        Booked
      </span>
    ) : booking.status === 'Completed' ? (
      <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40">
        Completed
      </span>
    ) : (
      <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/40">
        Cancelled
      </span>
    );

  return (
    <article
      className={`comic-panel border-slate-300 dark:border-slate-700 border-l-4 ${railColor} bg-white dark:bg-[#11151C] p-5 shadow-comic-light dark:shadow-comic-dark space-y-4`}
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-900 text-emerald-300 border border-emerald-500/40 tabular-nums-mono">
              {booking.id}
            </span>
            {statusBadge}
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {formatRelativeDelta(booking.startTime, now)}
            </span>
          </div>

          <h3 className="font-display text-2xl tracking-wide uppercase text-slate-900 dark:text-white mt-2">
            {offer.title}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-emerald-500" />
              Mentor: <strong className="text-slate-900 dark:text-slate-200">{mentor.name}</strong>
            </span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums-mono">
              <Clock className="w-3.5 h-3.5" />
              {formatTimeRange(booking.startTime, booking.endTime)}
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-bold text-amber-600 dark:text-amber-300">
              <Coins className="w-3.5 h-3.5" />
              {booking.creditCost} cr
            </span>
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-stretch sm:items-end gap-2">
          {booking.status === 'Booked' && (
            <button
              type="button"
              onClick={() => onCancel(booking.id)}
              className={`bevel-panel inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-mono font-bold uppercase transition-colors ${
                refundPreview.isFullRefund
                  ? 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/50'
                  : 'bg-rose-600 hover:bg-rose-500 text-white'
              }`}
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancel Session
            </button>
          )}
        </div>
      </div>

      {booking.status === 'Booked' && (
        <div
          className={`border-2 px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 ${
            refundPreview.isFullRefund
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
              : 'border-rose-500/50 bg-rose-500/10 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            {refundPreview.isFullRefund ? (
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
            )}
            {refundPreview.isFullRefund
              ? 'Full Refund Window (>=2h before start)'
              : 'Late Cancellation Window (<2h before start: 50% rounded down)'}
          </span>
          <span className="font-mono font-bold tabular-nums-mono shrink-0">
            Refund: +{refundPreview.refundAmount} cr
          </span>
        </div>
      )}

      {booking.status === 'Cancelled' && (
        <div className="border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B0E] px-3.5 py-2 text-xs text-slate-600 dark:text-slate-400 flex items-center justify-between">
          <span>Session cancelled and slot returned to exchange.</span>
          <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 tabular-nums-mono">
            Refunded: +{booking.refundAmount ?? 0} cr
          </span>
        </div>
      )}

      {booking.status === 'Completed' && (
        <div className="border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090B0E] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {existingRating ? (
            <>
              <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>
                  Verified Rating Recorded ({existingRating.stars}/5) — single rating locked.
                </span>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => onRate(booking.id, star)}
                    title="Attempt duplicate rating (blocked by protocol)"
                    className="p-0.5"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        star <= existingRating.stars
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-400 dark:text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="text-xs">
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  Rate this completed session (1–5 stars)
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  Your rating immediately updates {mentor.name}&apos;s offer average.
                </p>
              </div>
              <div className="flex items-center gap-1" onMouseLeave={() => setHoverStar(0)}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverStar(star)}
                    onClick={() => onRate(booking.id, star)}
                    aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                    className="p-1 hover:bg-amber-500/15 transition-colors"
                  >
                    <Star
                      className={`w-5 h-5 transition-colors ${
                        star <= hoverStar
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </article>
  );
};
