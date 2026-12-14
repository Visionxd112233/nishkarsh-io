export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Languages'
  | 'Music'
  | 'Academics';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type SessionDuration = 30 | 60;
export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';
export type LedgerEntryType = 'BOOKING' | 'REFUND' | 'EARNING';

export interface Member {
  id: string;
  name: string;
  major: string;
  avatarCode: string;
}

export interface TimeSlot {
  id: string;
  startTime: number;
  endTime: number;
  bookingId: string | null;
}

export interface RatingEntry {
  bookingId: string;
  learnerId: string;
  stars: 1 | 2 | 3 | 4 | 5;
  createdAt: number;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: 1 | 2 | 3 | 4 | 5;
  slots: TimeSlot[];
  ratings: RatingEntry[];
  createdAt: number;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  mentorId: string;
  learnerId: string;
  startTime: number;
  endTime: number;
  creditCost: number;
  status: BookingStatus;
  createdAt: number;
  cancelledAt: number | null;
  completedAt: number | null;
  refundAmount: number | null;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  bookingId: string;
  offerTitle: string;
  type: LedgerEntryType;
  amount: number;
  timestamp: number;
  note: string;
}

export interface SkillSwapState {
  schemaVersion: number;
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
}

export type EngineErrorCode =
  | 'SELF_BOOKING'
  | 'SLOT_TAKEN'
  | 'SLOT_PAST'
  | 'BOOKING_LIMIT_REACHED'
  | 'TIME_OVERLAP'
  | 'INSUFFICIENT_CREDITS'
  | 'INVALID_STATE_TRANSITION'
  | 'SESSION_NOT_STARTED'
  | 'ALREADY_RATED'
  | 'INVALID_RATING'
  | 'INVALID_OFFER_INPUT'
  | 'NOT_FOUND'
  | 'UNAUTHORIZED_ACTOR';

export type EngineResult<T> =
  | { ok: true; state: SkillSwapState; data: T }
  | { ok: false; code: EngineErrorCode; title: string; error: string };

export interface CreateOfferInput {
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  slotStartTimes: number[];
}

export interface WalletStats {
  baseCredits: number;
  totalSpent: number;
  totalRefunded: number;
  totalEarned: number;
  netLedger: number;
  balance: number;
  reconciled: boolean;
}

export interface RatingStats {
  average: number | null;
  sortScore: number;
  count: number;
}

export interface MentorLeaderboardEntry {
  member: Member;
  completedSessions: number;
  totalCreditsEarned: number;
  averageRating: number | null;
  ratingCount: number;
  activeOffers: number;
}
