import type {
  Booking,
  CreateOfferInput,
  EngineErrorCode,
  EngineResult,
  LedgerEntry,
  MentorLeaderboardEntry,
  RatingStats,
  SkillCategory,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
  WalletStats,
} from './types';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design',
  'Languages',
  'Music',
  'Academics',
];

function fail<T>(
  code: EngineErrorCode,
  title: string,
  error: string
): EngineResult<T> {
  return { ok: false, code, title, error };
}

/**
 * Computes live member balance strictly from STARTING_CREDITS + sum of member ledger entries.
 * Never reads or stores a mutable balance field on Member.
 */
export function getMemberBalance(
  state: SkillSwapState,
  memberId: string
): number {
  let sum = 0;
  for (const entry of state.ledger) {
    if (entry.memberId === memberId) {
      sum += entry.amount;
    }
  }
  return STARTING_CREDITS + sum;
}

export function getMemberLedger(
  state: SkillSwapState,
  memberId: string
): LedgerEntry[] {
  return state.ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => b.timestamp - a.timestamp);
}

export function getMemberWalletStats(
  state: SkillSwapState,
  memberId: string
): WalletStats {
  let totalSpent = 0;
  let totalRefunded = 0;
  let totalEarned = 0;
  let netLedger = 0;

  for (const entry of state.ledger) {
    if (entry.memberId !== memberId) continue;
    netLedger += entry.amount;
    if (entry.type === 'BOOKING') {
      totalSpent += Math.abs(entry.amount);
    } else if (entry.type === 'REFUND') {
      totalRefunded += entry.amount;
    } else if (entry.type === 'EARNING') {
      totalEarned += entry.amount;
    }
  }

  const balance = STARTING_CREDITS + netLedger;
  const reconciled =
    balance === STARTING_CREDITS - totalSpent + totalRefunded + totalEarned;

  return {
    baseCredits: STARTING_CREDITS,
    totalSpent,
    totalRefunded,
    totalEarned,
    netLedger,
    balance,
    reconciled,
  };
}

export function getActiveLearnerBookings(
  state: SkillSwapState,
  learnerId: string
): Booking[] {
  return state.bookings.filter(
    (b) => b.learnerId === learnerId && b.status === 'Booked'
  );
}

export function getOpenFutureSlots(
  offer: SkillOffer,
  now: number = Date.now()
): TimeSlot[] {
  return offer.slots
    .filter((s) => s.bookingId === null && s.startTime > now)
    .sort((a, b) => a.startTime - b.startTime);
}

export function isOfferFullyBooked(
  offer: SkillOffer,
  now: number = Date.now()
): boolean {
  return getOpenFutureSlots(offer, now).length === 0;
}

export function getOfferRatingStats(offer: SkillOffer): RatingStats {
  const count = offer.ratings.length;
  if (count === 0) {
    return { average: null, sortScore: 0, count: 0 };
  }
  const sum = offer.ratings.reduce((acc, r) => acc + r.stars, 0);
  const average = Math.round((sum / count) * 100) / 100;
  return { average, sortScore: average, count };
}

export function getRefundPreview(
  booking: Pick<Booking, 'creditCost' | 'startTime'>,
  now: number = Date.now()
): { refundAmount: number; isFullRefund: boolean; msUntilStart: number } {
  const msUntilStart = booking.startTime - now;
  const isFullRefund = msUntilStart >= TWO_HOURS_MS;
  const refundAmount = isFullRefund
    ? booking.creditCost
    : Math.floor(booking.creditCost / 2);
  return { refundAmount, isFullRefund, msUntilStart };
}

export function generateUniqueBookingId(state: SkillSwapState): string {
  const existingIds = new Set(state.bookings.map((b) => b.id));
  for (let i = 0; i < 50; i++) {
    const code = Math.floor(1000 + Math.random() * 9000);
    const candidate = `SW-${code}`;
    if (!existingIds.has(candidate)) return candidate;
  }
  return `SW-${Date.now().toString().slice(-6)}`;
}

/**
 * 5-Gate Booking Guard Pipeline:
 * 1. Block self-booking
 * 2. Block taken or past slot
 * 3. Block >= 3 active Booked sessions for learner
 * 4. Block overlapping active Booked sessions (strict < allows adjacent back-to-back)
 * 5. Block if derived balance < offer.creditCost
 */
export function bookSlot(
  state: SkillSwapState,
  learnerId: string,
  offerId: string,
  slotId: string,
  now: number = Date.now()
): EngineResult<Booking> {
  const learner = state.members.find((m) => m.id === learnerId);
  if (!learner) {
    return fail('NOT_FOUND', 'OPERATOR UNKNOWN', 'Active member record was not found.');
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return fail('NOT_FOUND', 'OFFER NOT FOUND', 'The selected skill offer does not exist.');
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return fail('NOT_FOUND', 'SLOT NOT FOUND', 'The selected time slot does not exist.');
  }

  // Gate 1: Self-booking
  if (offer.mentorId === learnerId) {
    return fail(
      'SELF_BOOKING',
      'DOOM FORBIDS SELF-DEALING',
      'You cannot book your own skill offer.'
    );
  }

  // Gate 2: Already taken or in the past
  if (slot.bookingId !== null) {
    return fail(
      'SLOT_TAKEN',
      'TEMPORAL BREACH BLOCKED',
      'This slot is already taken by another learner.'
    );
  }
  if (slot.startTime <= now) {
    return fail(
      'SLOT_PAST',
      'TEMPORAL BREACH BLOCKED',
      'This slot is in the past and cannot be booked.'
    );
  }

  // Gate 3: 3 active booking cap per learner
  const activeBookings = getActiveLearnerBookings(state, learnerId);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return fail(
      'BOOKING_LIMIT_REACHED',
      'DECREE LIMIT REACHED',
      `You already hold the maximum of ${MAX_ACTIVE_BOOKINGS} active bookings.`
    );
  }

  // Gate 4: Overlap check strictly scoped to learner's active Booked sessions
  const overlapping = activeBookings.find(
    (existing) =>
      slot.startTime < existing.endTime && existing.startTime < slot.endTime
  );
  if (overlapping) {
    return fail(
      'TIME_OVERLAP',
      'TIMELINE COLLISION DETECTED',
      `This slot overlaps your active booking (${overlapping.id}).`
    );
  }

  // Gate 5: Derived credit check
  const balance = getMemberBalance(state, learnerId);
  if (balance < offer.creditCost) {
    return fail(
      'INSUFFICIENT_CREDITS',
      'INSUFFICIENT TRIBUTE',
      `You need ${offer.creditCost} credits, but your wallet holds only ${balance}.`
    );
  }

  const bookingId = generateUniqueBookingId(state);
  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    mentorId: offer.mentorId,
    learnerId,
    startTime: slot.startTime,
    endTime: slot.endTime,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: now,
    cancelledAt: null,
    completedAt: null,
    refundAmount: null,
  };

  const ledgerEntry: LedgerEntry = {
    id: `led-${bookingId}-book`,
    memberId: learnerId,
    bookingId,
    offerTitle: offer.title,
    type: 'BOOKING',
    amount: -offer.creditCost,
    timestamp: now,
    note: `Escrow locked for ${offer.title} (${bookingId})`,
  };

  const nextOffers = state.offers.map((o) =>
    o.id === offer.id
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === slot.id ? { ...s, bookingId } : s
          ),
        }
      : o
  );

  return {
    ok: true,
    state: {
      ...state,
      offers: nextOffers,
      bookings: [...state.bookings, newBooking],
      ledger: [...state.ledger, ledgerEntry],
    },
    data: newBooking,
  };
}

/**
 * Cancels a Booked session following the 2-hour refund rule:
 * >= 2h before start: 100% refund
 * < 2h before start: Math.floor(creditCost / 2)
 * Frees slot and records REFUND ledger entry.
 */
export function cancelBooking(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  now: number = Date.now()
): EngineResult<Booking> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return fail('NOT_FOUND', 'BOOKING NOT FOUND', 'Booking record could not be located.');
  }

  if (booking.learnerId !== learnerId) {
    return fail(
      'UNAUTHORIZED_ACTOR',
      'ACCESS DENIED',
      'Only the learner who booked this session can cancel it.'
    );
  }

  if (booking.status !== 'Booked') {
    return fail(
      'INVALID_STATE_TRANSITION',
      'PROTOCOL LOCKED',
      `Cannot cancel a session that is already ${booking.status}.`
    );
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  const { refundAmount, isFullRefund } = getRefundPreview(booking, now);

  const updatedBooking: Booking = {
    ...booking,
    status: 'Cancelled',
    cancelledAt: now,
    refundAmount,
  };

  const ledgerEntry: LedgerEntry = {
    id: `led-${booking.id}-refund`,
    memberId: learnerId,
    bookingId: booking.id,
    offerTitle: offer ? offer.title : booking.offerId,
    type: 'REFUND',
    amount: refundAmount,
    timestamp: now,
    note: isFullRefund
      ? `Full refund (>=2h window) for ${booking.id}`
      : `50% late-cancel refund (<2h window) for ${booking.id}`,
  };

  const nextOffers = state.offers.map((o) =>
    o.id === booking.offerId
      ? {
          ...o,
          slots: o.slots.map((s) =>
            s.id === booking.slotId && s.bookingId === booking.id
              ? { ...s, bookingId: null }
              : s
          ),
        }
      : o
  );

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id ? updatedBooking : b
  );

  return {
    ok: true,
    state: {
      ...state,
      offers: nextOffers,
      bookings: nextBookings,
      ledger: [...state.ledger, ledgerEntry],
    },
    data: updatedBooking,
  };
}

/**
 * Mentor marks a Booked session as Completed strictly after its startTime.
 * Transfers +creditCost from escrow into the mentor's ledger.
 */
export function completeBooking(
  state: SkillSwapState,
  mentorId: string,
  bookingId: string,
  now: number = Date.now()
): EngineResult<Booking> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return fail('NOT_FOUND', 'BOOKING NOT FOUND', 'Booking record could not be located.');
  }

  if (booking.mentorId !== mentorId) {
    return fail(
      'UNAUTHORIZED_ACTOR',
      'ACCESS DENIED',
      'Only the session mentor can mark this booking as Completed.'
    );
  }

  if (booking.status !== 'Booked') {
    return fail(
      'INVALID_STATE_TRANSITION',
      'PROTOCOL LOCKED',
      `Cannot complete a session with status "${booking.status}".`
    );
  }

  if (now < booking.startTime) {
    return fail(
      'SESSION_NOT_STARTED',
      'PREMATURE CLAIM REJECTED',
      'Mentors can only mark a session Completed after its start time.'
    );
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);

  const updatedBooking: Booking = {
    ...booking,
    status: 'Completed',
    completedAt: now,
  };

  const ledgerEntry: LedgerEntry = {
    id: `led-${booking.id}-earn`,
    memberId: mentorId,
    bookingId: booking.id,
    offerTitle: offer ? offer.title : booking.offerId,
    type: 'EARNING',
    amount: booking.creditCost,
    timestamp: now,
    note: `Escrow released for teaching ${offer ? offer.title : booking.id}`,
  };

  return {
    ok: true,
    state: {
      ...state,
      bookings: state.bookings.map((b) =>
        b.id === booking.id ? updatedBooking : b
      ),
      ledger: [...state.ledger, ledgerEntry],
    },
    data: updatedBooking,
  };
}

/**
 * Allows a learner to submit exactly one 1–5 star rating for a Completed session.
 */
export function rateBooking(
  state: SkillSwapState,
  learnerId: string,
  bookingId: string,
  stars: number,
  now: number = Date.now()
): EngineResult<SkillOffer> {
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return fail('NOT_FOUND', 'BOOKING NOT FOUND', 'Booking record could not be located.');
  }

  if (booking.learnerId !== learnerId) {
    return fail(
      'UNAUTHORIZED_ACTOR',
      'ACCESS DENIED',
      'Only the learner who attended this session can rate it.'
    );
  }

  if (booking.status !== 'Completed') {
    return fail(
      'INVALID_STATE_TRANSITION',
      'RATING BLOCKED',
      'You can only rate a session after it is Completed.'
    );
  }

  if (!Number.isInteger(stars) || stars < 1 || stars > 5) {
    return fail(
      'INVALID_RATING',
      'INVALID RATING VALUE',
      'Rating must be a whole number from 1 to 5 stars.'
    );
  }

  const offer = state.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return fail('NOT_FOUND', 'OFFER NOT FOUND', 'Offer could not be located.');
  }

  if (offer.ratings.some((r) => r.bookingId === bookingId)) {
    return fail(
      'ALREADY_RATED',
      'DUPLICATE RATING BLOCKED',
      'You have already submitted a rating for this completed session.'
    );
  }

  const updatedOffer: SkillOffer = {
    ...offer,
    ratings: [
      ...offer.ratings,
      {
        bookingId,
        learnerId,
        stars: stars as 1 | 2 | 3 | 4 | 5,
        createdAt: now,
      },
    ],
  };

  return {
    ok: true,
    state: {
      ...state,
      offers: state.offers.map((o) => (o.id === offer.id ? updatedOffer : o)),
    },
    data: updatedOffer,
  };
}

/**
 * Creates a validated skill offer with >= 1 non-overlapping future slot within 7 days.
 */
export function createOffer(
  state: SkillSwapState,
  mentorId: string,
  input: CreateOfferInput,
  now: number = Date.now()
): EngineResult<SkillOffer> {
  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return fail('NOT_FOUND', 'OPERATOR UNKNOWN', 'Mentor account not found.');
  }

  const title = input.title.trim();
  const description = input.description.trim();

  if (title.length < 3) {
    return fail(
      'INVALID_OFFER_INPUT',
      'INVALID OFFER SPECIFICATION',
      'Offer title must be at least 3 characters.'
    );
  }

  if (description.length < 5) {
    return fail(
      'INVALID_OFFER_INPUT',
      'INVALID OFFER SPECIFICATION',
      'Please provide a brief description (at least 5 characters).'
    );
  }

  if (!SKILL_CATEGORIES.includes(input.category)) {
    return fail(
      'INVALID_OFFER_INPUT',
      'INVALID CATEGORY',
      'Select a valid skill category.'
    );
  }

  if (input.durationMinutes !== 30 && input.durationMinutes !== 60) {
    return fail(
      'INVALID_OFFER_INPUT',
      'INVALID DURATION',
      'Session duration must be either 30 or 60 minutes.'
    );
  }

  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < 1 ||
    input.creditCost > 5
  ) {
    return fail(
      'INVALID_OFFER_INPUT',
      'INVALID CREDIT COST',
      'Credit cost must be an integer between 1 and 5.'
    );
  }

  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return fail(
      'INVALID_OFFER_INPUT',
      'TIME SLOTS REQUIRED',
      'Add at least one future time slot before publishing an offer.'
    );
  }

  const durationMs = input.durationMinutes * 60_000;
  const maxAllowedStart = now + SEVEN_DAYS_MS + 60_000; // 1m grace for slow form submission
  const sortedStarts = [...input.slotStartTimes].sort((a, b) => a - b);

  for (let i = 0; i < sortedStarts.length; i++) {
    const start = sortedStarts[i];
    if (!Number.isFinite(start) || start <= now) {
      return fail(
        'INVALID_OFFER_INPUT',
        'PAST TIME SLOT REJECTED',
        'All time slots must be scheduled in the future.'
      );
    }
    if (start > maxAllowedStart) {
      return fail(
        'INVALID_OFFER_INPUT',
        'HORIZON EXCEEDED',
        'Time slots must fall within the next 7 days.'
      );
    }
    if (i > 0) {
      const prevStart = sortedStarts[i - 1];
      const prevEnd = prevStart + durationMs;
      if (start === prevStart) {
        return fail(
          'INVALID_OFFER_INPUT',
          'DUPLICATE SLOT REJECTED',
          'Duplicate time slots are not permitted on the same offer.'
        );
      }
      if (start < prevEnd) {
        return fail(
          'INVALID_OFFER_INPUT',
          'OVERLAPPING OFFER SLOTS',
          'Time slots within the same offer cannot overlap each other.'
        );
      }
    }
  }

  const offerId = `off-${Date.now().toString(36)}-${Math.floor(Math.random() * 900 + 100)}`;
  const slots: TimeSlot[] = sortedStarts.map((start, idx) => ({
    id: `${offerId}-s${idx + 1}`,
    startTime: start,
    endTime: start + durationMs,
    bookingId: null,
  }));

  const newOffer: SkillOffer = {
    id: offerId,
    mentorId,
    title,
    description,
    category: input.category,
    level: input.level,
    durationMinutes: input.durationMinutes,
    creditCost: input.creditCost as 1 | 2 | 3 | 4 | 5,
    slots,
    ratings: [],
    createdAt: now,
  };

  return {
    ok: true,
    state: {
      ...state,
      offers: [newOffer, ...state.offers],
    },
    data: newOffer,
  };
}

export function setActiveMember(
  state: SkillSwapState,
  memberId: string
): SkillSwapState {
  if (!state.members.some((m) => m.id === memberId)) {
    return state;
  }
  return { ...state, activeMemberId: memberId };
}

export function getRecommendedOffers(
  state: SkillSwapState,
  memberId: string,
  now: number = Date.now(),
  limit: number = 4
): SkillOffer[] {
  const bookedOfferIds = new Set(
    state.bookings.filter((b) => b.learnerId === memberId).map((b) => b.offerId)
  );

  const preferredCategories = new Set<SkillCategory>();
  for (const offer of state.offers) {
    if (bookedOfferIds.has(offer.id)) {
      preferredCategories.add(offer.category);
    }
  }

  const eligible = state.offers.filter(
    (o) => o.mentorId !== memberId && !isOfferFullyBooked(o, now)
  );

  if (preferredCategories.size === 0) {
    return [...eligible]
      .sort(
        (a, b) =>
          getOfferRatingStats(b).sortScore - getOfferRatingStats(a).sortScore
      )
      .slice(0, limit);
  }

  const matched = eligible
    .filter((o) => preferredCategories.has(o.category))
    .sort(
      (a, b) =>
        getOfferRatingStats(b).sortScore - getOfferRatingStats(a).sortScore
    );

  if (matched.length >= limit) {
    return matched.slice(0, limit);
  }

  const matchedIds = new Set(matched.map((m) => m.id));
  const fallback = eligible
    .filter((o) => !matchedIds.has(o.id))
    .sort(
      (a, b) =>
        getOfferRatingStats(b).sortScore - getOfferRatingStats(a).sortScore
    );

  return [...matched, ...fallback].slice(0, limit);
}

export function getTopMentorsLeaderboard(
  state: SkillSwapState
): MentorLeaderboardEntry[] {
  return state.members
    .map((member) => {
      const mentorCompleted = state.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      );
      const totalCreditsEarned = state.ledger
        .filter((e) => e.memberId === member.id && e.type === 'EARNING')
        .reduce((acc, e) => acc + e.amount, 0);

      const mentorOffers = state.offers.filter((o) => o.mentorId === member.id);
      const allRatings = mentorOffers.flatMap((o) => o.ratings);
      const averageRating =
        allRatings.length > 0
          ? Math.round(
              (allRatings.reduce((acc, r) => acc + r.stars, 0) /
                allRatings.length) *
                100
            ) / 100
          : null;

      return {
        member,
        completedSessions: mentorCompleted.length,
        totalCreditsEarned,
        averageRating,
        ratingCount: allRatings.length,
        activeOffers: mentorOffers.length,
      };
    })
    .sort((a, b) => {
      if (b.completedSessions !== a.completedSessions) {
        return b.completedSessions - a.completedSessions;
      }
      if ((b.averageRating ?? 0) !== (a.averageRating ?? 0)) {
        return (b.averageRating ?? 0) - (a.averageRating ?? 0);
      }
      return b.totalCreditsEarned - a.totalCreditsEarned;
    });
}
