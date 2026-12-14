import { describe, expect, it } from 'vitest';
import {
  STARTING_CREDITS,
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  getMemberWalletStats,
  getOfferRatingStats,
  getOpenFutureSlots,
  getRecommendedOffers,
  getTopMentorsLeaderboard,
  isOfferFullyBooked,
  rateBooking,
} from '../skillSwapEngine';
import { createSeedState } from '../seedData';
import type { SkillSwapState } from '../types';

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const BASE_NOW = 1_797_230_000_000;

function assertAllBalancesReconcile(state: SkillSwapState) {
  for (const member of state.members) {
    const stats = getMemberWalletStats(state, member.id);
    const manualSum = state.ledger
      .filter((e) => e.memberId === member.id)
      .reduce((acc, e) => acc + e.amount, 0);
    expect(stats.balance).toBe(STARTING_CREDITS + manualSum);
    expect(stats.reconciled).toBe(true);
    expect(getMemberBalance(state, member.id)).toBe(stats.balance);
  }
}

describe('SkillSwap Pure Domain Engine — Seed & All 14 PDF Self-Test Scenarios', () => {
  it('initializes 5 members with exact ledger-derived balances and all required demo fixtures', () => {
    const state = createSeedState(BASE_NOW);
    expect(state.members).toHaveLength(5);
    expect(state.offers.length).toBeGreaterThanOrEqual(14);
    expect(state.activeMemberId).toBe('m1');

    expect(getMemberBalance(state, 'm1')).toBe(10);
    expect(getMemberBalance(state, 'm2')).toBe(3);
    expect(getMemberBalance(state, 'm3')).toBe(4);
    expect(getMemberBalance(state, 'm4')).toBe(10);
    expect(getMemberBalance(state, 'm5')).toBe(9);
    assertAllBalancesReconcile(state);

    // Fully booked offer fixture
    const fullyBooked = state.offers.find((o) => o.id === 'off-ableton-mix')!;
    expect(isOfferFullyBooked(fullyBooked, BASE_NOW)).toBe(true);
    expect(getOpenFutureSlots(fullyBooked, BASE_NOW)).toHaveLength(0);

    // Past slot alongside future slots fixture
    const guitarOffer = state.offers.find((o) => o.id === 'off-guitar-chord')!;
    expect(guitarOffer.slots.some((s) => s.startTime < BASE_NOW && s.bookingId === null)).toBe(true);
    expect(getOpenFutureSlots(guitarOffer, BASE_NOW).length).toBeGreaterThan(0);

    // Unrated offers return null average & 0 sortScore (no NaN)
    expect(getOfferRatingStats(guitarOffer)).toEqual({
      average: null,
      sortScore: 0,
      count: 0,
    });
  });

  it('Scenario 1: Book a 3-credit session with 10 credits -> balance becomes 7, escrow held from mentor', () => {
    const state = createSeedState(BASE_NOW);
    const offer = state.offers.find((o) => o.id === 'off-algo-dp')!; // cost 3, mentor m4
    const openSlot = getOpenFutureSlots(offer, BASE_NOW)[0];

    const mentorBefore = getMemberBalance(state, offer.mentorId);
    const res = bookSlot(state, 'm1', offer.id, openSlot.id, BASE_NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.data.id).toMatch(/^SW-/);
    expect(getMemberBalance(res.state, 'm1')).toBe(7);
    expect(getMemberBalance(res.state, offer.mentorId)).toBe(mentorBefore); // 0 until completion
    const latestEntry = res.state.ledger[res.state.ledger.length - 1];
    expect(latestEntry.type).toBe('BOOKING');
    expect(latestEntry.amount).toBe(-3);
    assertAllBalancesReconcile(res.state);
  });

  it('Scenario 2: Book a 5-credit session with 4 credits -> blocked (INSUFFICIENT_CREDITS)', () => {
    const state = createSeedState(BASE_NOW);
    expect(getMemberBalance(state, 'm3')).toBe(4);
    const offer = state.offers.find((o) => o.id === 'off-motion-ux')!; // cost 5
    const slot = getOpenFutureSlots(offer, BASE_NOW)[0];

    const res = bookSlot(state, 'm3', offer.id, slot.id, BASE_NOW);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.code).toBe('INSUFFICIENT_CREDITS');
  });

  it('Scenario 3: Book your own offer -> blocked with clear message (SELF_BOOKING)', () => {
    const state = createSeedState(BASE_NOW);
    const ownOffer = state.offers.find((o) => o.mentorId === 'm1')!;
    const slot = getOpenFutureSlots(ownOffer, BASE_NOW)[0];

    const res = bookSlot(state, 'm1', ownOffer.id, slot.id, BASE_NOW);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.code).toBe('SELF_BOOKING');
    expect(res.error).toMatch(/own skill offer/i);
  });

  it('Scenario 4: Book a slot already taken or in the past -> blocked (SLOT_TAKEN / SLOT_PAST)', () => {
    const state = createSeedState(BASE_NOW);
    // Taken slot on off-algo-dp (booked by m2 as SW-1042)
    const dpOffer = state.offers.find((o) => o.id === 'off-algo-dp')!;
    const takenSlot = dpOffer.slots.find((s) => s.bookingId !== null)!;
    const takenRes = bookSlot(state, 'm1', dpOffer.id, takenSlot.id, BASE_NOW);
    expect(takenRes.ok).toBe(false);
    if (!takenRes.ok) expect(takenRes.code).toBe('SLOT_TAKEN');

    // Past unbooked slot on off-guitar-chord
    const guitarOffer = state.offers.find((o) => o.id === 'off-guitar-chord')!;
    const pastSlot = guitarOffer.slots.find((s) => s.startTime < BASE_NOW && s.bookingId === null)!;
    const pastRes = bookSlot(state, 'm1', guitarOffer.id, pastSlot.id, BASE_NOW);
    expect(pastRes.ok).toBe(false);
    if (!pastRes.ok) expect(pastRes.code).toBe('SLOT_PAST');
  });

  it('Scenario 5: Hold 3 active bookings and try a 4th -> blocked (BOOKING_LIMIT_REACHED)', () => {
    const state = createSeedState(BASE_NOW);
    // m2 (Maya) holds 3 active bookings (SW-1042, SW-1043, SW-1044)
    const openOffer = state.offers.find((o) => o.id === 'off-git-flow')!; // cost 1, m2 has 3 cr
    const slot = getOpenFutureSlots(openOffer, BASE_NOW)[0];

    const res = bookSlot(state, 'm2', openOffer.id, slot.id, BASE_NOW);
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.code).toBe('BOOKING_LIMIT_REACHED');
  });

  it('Scenario 6: Book two sessions at overlapping times -> blocked; back-to-back adjacent slots allowed', () => {
    const state = createSeedState(BASE_NOW);
    // Aarav (m1) books off-algo-dp at now + 24h
    const dpOffer = state.offers.find((o) => o.id === 'off-algo-dp')!;
    const dp24h = dpOffer.slots.find((s) => s.startTime === BASE_NOW + 24 * HOUR)!;
    const r1 = bookSlot(state, 'm1', dpOffer.id, dp24h.id, BASE_NOW);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;

    // Now Aarav attempts off-system-design at the identical now + 24h -> TIME_OVERLAP
    const sysOffer = r1.state.offers.find((o) => o.id === 'off-system-design')!;
    const sys24h = sysOffer.slots.find((s) => s.startTime === BASE_NOW + 24 * HOUR)!;
    const r2 = bookSlot(r1.state, 'm1', sysOffer.id, sys24h.id, BASE_NOW);
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.code).toBe('TIME_OVERLAP');

    // Back-to-back adjacent slots on off-figma-systems (now+10h..11h and now+11h..12h) MUST both succeed
    const figma = r1.state.offers.find((o) => o.id === 'off-figma-systems')!;
    const s1 = figma.slots.find((s) => s.startTime === BASE_NOW + 10 * HOUR)!;
    const s2 = figma.slots.find((s) => s.startTime === BASE_NOW + 11 * HOUR)!;
    const b1 = bookSlot(r1.state, 'm1', figma.id, s1.id, BASE_NOW);
    expect(b1.ok).toBe(true);
    if (!b1.ok) return;
    const b2 = bookSlot(b1.state, 'm1', figma.id, s2.id, BASE_NOW);
    expect(b2.ok).toBe(true);
    if (b2.ok) assertAllBalancesReconcile(b2.state);
  });

  it('Scenario 7: Cancel >= 2 hours before start (cost 3) -> full refund of 3 credits & slot reopens', () => {
    const state = createSeedState(BASE_NOW);
    const before = getMemberBalance(state, 'm2'); // 3
    // SW-1043 starts at BASE_NOW + 6h, cost 3
    const res = cancelBooking(state, 'm2', 'SW-1043', BASE_NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.data.status).toBe('Cancelled');
    expect(res.data.refundAmount).toBe(3);
    expect(getMemberBalance(res.state, 'm2')).toBe(before + 3);

    // Slot reopened
    const dockerOffer = res.state.offers.find((o) => o.id === 'off-docker-dev')!;
    const reopenedSlot = dockerOffer.slots.find((s) => s.id === 'off-docker-dev-s1')!;
    expect(reopenedSlot.bookingId).toBeNull();
    assertAllBalancesReconcile(res.state);
  });

  it('Scenario 8: Cancel < 2 hours before start (cost 3) -> 50% rounded down (1 credit) & cost 1 -> 0', () => {
    const state = createSeedState(BASE_NOW);
    const before = getMemberBalance(state, 'm2'); // 3
    // SW-1042 starts at BASE_NOW + 50m, cost 3
    const res = cancelBooking(state, 'm2', 'SW-1042', BASE_NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.data.refundAmount).toBe(1);
    expect(getMemberBalance(res.state, 'm2')).toBe(before + 1);
    assertAllBalancesReconcile(res.state);

    // Also test cost 1 <2h -> refund 0
    const gitOffer = res.state.offers.find((o) => o.id === 'off-git-flow')!;
    const gitSlot = getOpenFutureSlots(gitOffer, BASE_NOW)[0];
    const booked = bookSlot(res.state, 'm3', gitOffer.id, gitSlot.id, BASE_NOW);
    expect(booked.ok).toBe(true);
    if (!booked.ok) return;
    const lateNow = gitSlot.startTime - 30 * MIN;
    const cancel1 = cancelBooking(booked.state, 'm3', booked.data.id, lateNow);
    expect(cancel1.ok).toBe(true);
    if (!cancel1.ok) return;
    expect(cancel1.data.refundAmount).toBe(0);
    assertAllBalancesReconcile(cancel1.state);
  });

  it('Scenario 9: Try to cancel a Completed session -> blocked (INVALID_STATE_TRANSITION)', () => {
    const state = createSeedState(BASE_NOW);
    // SW-1018 is Completed for m2
    const res = cancelBooking(state, 'm2', 'SW-1018', BASE_NOW);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('INVALID_STATE_TRANSITION');
  });

  it('Scenario 10: Mentor marks a session Completed before it starts -> blocked (SESSION_NOT_STARTED)', () => {
    const state = createSeedState(BASE_NOW);
    // SW-1042 starts at BASE_NOW + 50m, mentor is m4
    const res = completeBooking(state, 'm4', 'SW-1042', BASE_NOW);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.code).toBe('SESSION_NOT_STARTED');
  });

  it('Scenario 11: Mentor marks Booked session Completed after start -> mentor wallet increases; blocks Cancelled & double completion', () => {
    const state = createSeedState(BASE_NOW);
    const before = getMemberBalance(state, 'm4'); // 10
    // SW-1045 started at BASE_NOW - 20m, cost 4, mentor m4
    const res = completeBooking(state, 'm4', 'SW-1045', BASE_NOW);
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.data.status).toBe('Completed');
    expect(getMemberBalance(res.state, 'm4')).toBe(before + 4);
    assertAllBalancesReconcile(res.state);

    // Double-completion blocked
    const twice = completeBooking(res.state, 'm4', 'SW-1045', BASE_NOW);
    expect(twice.ok).toBe(false);
    if (!twice.ok) expect(twice.code).toBe('INVALID_STATE_TRANSITION');

    // Cancelled session SW-1031 cannot be completed
    const cancelledComplete = completeBooking(res.state, 'm4', 'SW-1031', BASE_NOW + 20 * HOUR);
    expect(cancelledComplete.ok).toBe(false);
    if (!cancelledComplete.ok) expect(cancelledComplete.code).toBe('INVALID_STATE_TRANSITION');
  });

  it('Scenario 12: Rate a completed session once -> updates offer average; second rating blocked', () => {
    const state = createSeedState(BASE_NOW);
    // SW-1018 is Completed & unrated by m2 on off-guitar-chord
    const r1 = rateBooking(state, 'm2', 'SW-1018', 5, BASE_NOW);
    expect(r1.ok).toBe(true);
    if (!r1.ok) return;

    expect(getOfferRatingStats(r1.data)).toEqual({
      average: 5,
      sortScore: 5,
      count: 1,
    });

    const r2 = rateBooking(r1.state, 'm2', 'SW-1018', 3, BASE_NOW);
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.code).toBe('ALREADY_RATED');
  });

  it('Scenario 13: Create an offer with no time slot (or past/duplicate slots) -> rejected with error', () => {
    const state = createSeedState(BASE_NOW);
    const noSlots = createOffer(
      state,
      'm1',
      {
        title: 'Graph Algorithms Review',
        description: 'BFS, DFS, shortest paths, and MSTs.',
        category: 'Programming',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 3,
        slotStartTimes: [],
      },
      BASE_NOW
    );
    expect(noSlots.ok).toBe(false);
    if (!noSlots.ok) expect(noSlots.code).toBe('INVALID_OFFER_INPUT');

    const pastSlot = createOffer(
      state,
      'm1',
      {
        title: 'Graph Algorithms Review',
        description: 'BFS, DFS, shortest paths, and MSTs.',
        category: 'Programming',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 3,
        slotStartTimes: [BASE_NOW - 10 * MIN],
      },
      BASE_NOW
    );
    expect(pastSlot.ok).toBe(false);

    const dupSlot = createOffer(
      state,
      'm1',
      {
        title: 'Graph Algorithms Review',
        description: 'BFS, DFS, shortest paths, and MSTs.',
        category: 'Programming',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 3,
        slotStartTimes: [BASE_NOW + 5 * HOUR, BASE_NOW + 5 * HOUR],
      },
      BASE_NOW
    );
    expect(dupSlot.ok).toBe(false);

    const valid = createOffer(
      state,
      'm1',
      {
        title: 'Graph Algorithms Review',
        description: 'BFS, DFS, shortest paths, and MSTs.',
        category: 'Programming',
        level: 'Intermediate',
        durationMinutes: 60,
        creditCost: 3,
        slotStartTimes: [BASE_NOW + 5 * HOUR, BASE_NOW + 7 * HOUR],
      },
      BASE_NOW
    );
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(getOfferRatingStats(valid.data).average).toBeNull();
      expect(valid.data.slots).toHaveLength(2);
    }
  });

  it('Scenario 14: State survives JSON round-trip persistence + tie-breakers (recommendations & leaderboard)', () => {
    const state = createSeedState(BASE_NOW);
    const offer = state.offers.find((o) => o.id === 'off-algo-dp')!;
    const slot = getOpenFutureSlots(offer, BASE_NOW)[0];
    const booked = bookSlot(state, 'm1', offer.id, slot.id, BASE_NOW);
    expect(booked.ok).toBe(true);
    if (!booked.ok) return;

    // Simulate localStorage serialize/deserialize across page refresh
    const persisted = JSON.parse(JSON.stringify(booked.state)) as SkillSwapState;
    expect(getMemberBalance(persisted, 'm1')).toBe(7);
    expect(persisted.bookings.some((b) => b.id === booked.data.id)).toBe(true);
    assertAllBalancesReconcile(persisted);

    // Recommendations reflect Programming category booked by m1
    const recs = getRecommendedOffers(persisted, 'm1', BASE_NOW);
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.some((r) => r.category === 'Programming')).toBe(true);

    // Leaderboard ranks mentors with completed sessions at top
    const leaderboard = getTopMentorsLeaderboard(persisted);
    expect(leaderboard[0].completedSessions).toBeGreaterThan(0);
  });
});
