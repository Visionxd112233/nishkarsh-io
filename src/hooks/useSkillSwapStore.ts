import { useCallback, useEffect, useState } from 'react';
import { createSeedState } from '../engine/seedData';
import {
  bookSlot,
  cancelBooking,
  completeBooking,
  createOffer,
  rateBooking,
  setActiveMember,
} from '../engine/skillSwapEngine';
import type { CreateOfferInput, SkillSwapState } from '../engine/types';

export const STORAGE_KEY = 'skillswap_hud_state_v1';

export interface ToastNotice {
  id: string;
  tone: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

function loadOrSeedState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkillSwapState;
      if (
        parsed &&
        parsed.schemaVersion === 1 &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.offers) &&
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.ledger)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seed on corrupted JSON
  }
  return createSeedState(Date.now());
}

export function useSkillSwapStore() {
  const [state, setState] = useState<SkillSwapState>(() => loadOrSeedState());
  const [now, setNow] = useState<number>(() => Date.now());
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  // Persist every state change automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore localStorage errors
    }
  }, [state]);

  // 20-second live clock tick for real-time refund window & completion status previews
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 20_000);
    return () => window.clearInterval(id);
  }, []);

  const pushToast = useCallback(
    (tone: ToastNotice['tone'], title: string, message: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, tone, title, message }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const switchMember = useCallback(
    (memberId: string) => {
      setState((prev) => setActiveMember(prev, memberId));
      const target = state.members.find((m) => m.id === memberId);
      if (target) {
        pushToast(
          'info',
          'OPERATOR SWITCHED',
          `Active telemetry synchronized to ${target.name}.`
        );
      }
    },
    [state.members, pushToast]
  );

  const resetDemo = useCallback(() => {
    const freshNow = Date.now();
    const fresh = createSeedState(freshNow);
    setNow(freshNow);
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast(
      'info',
      'PROTOCOL RESET',
      'Demo ledger, 5 members, and 15 relative-time offers restored.'
    );
  }, [pushToast]);

  const handleBookSlot = useCallback(
    (offerId: string, slotId: string) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = bookSlot(state, state.activeMemberId, offerId, slotId, currentNow);
      if (!res.ok) {
        pushToast('error', res.title, res.error);
        return res;
      }
      setState(res.state);
      pushToast(
        'success',
        'DOOM APPROVES // Booking Confirmed',
        `Booking ${res.data.id} sealed. ${res.data.creditCost} credits placed in escrow.`
      );
      return res;
    },
    [state, pushToast]
  );

  const handleCancelBooking = useCallback(
    (bookingId: string) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = cancelBooking(state, state.activeMemberId, bookingId, currentNow);
      if (!res.ok) {
        pushToast('error', res.title, res.error);
        return res;
      }
      setState(res.state);
      pushToast(
        'success',
        'BOOKING CANCELLED',
        `Session ${res.data.id} cancelled. ${res.data.refundAmount ?? 0} credit(s) refunded and slot reopened.`
      );
      return res;
    },
    [state, pushToast]
  );

  const handleCompleteBooking = useCallback(
    (bookingId: string) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = completeBooking(state, state.activeMemberId, bookingId, currentNow);
      if (!res.ok) {
        pushToast('error', res.title, res.error);
        return res;
      }
      setState(res.state);
      pushToast(
        'success',
        'ESCROW UNSEALED // Credits Transferred',
        `+${res.data.creditCost} credits added to mentor ledger for ${res.data.id}.`
      );
      return res;
    },
    [state, pushToast]
  );

  const handleRateBooking = useCallback(
    (bookingId: string, stars: number) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = rateBooking(state, state.activeMemberId, bookingId, stars, currentNow);
      if (!res.ok) {
        pushToast('error', res.title, res.error);
        return res;
      }
      setState(res.state);
      pushToast(
        'success',
        'RATING RECORDED',
        `Submitted ${stars}/5 star evaluation. Offer rating recalculated.`
      );
      return res;
    },
    [state, pushToast]
  );

  const handleCreateOffer = useCallback(
    (input: CreateOfferInput) => {
      const currentNow = Date.now();
      setNow(currentNow);
      const res = createOffer(state, state.activeMemberId, input, currentNow);
      if (!res.ok) {
        pushToast('error', res.title, res.error);
        return res;
      }
      setState(res.state);
      pushToast(
        'success',
        'OFFER PUBLISHED',
        `"${res.data.title}" deployed to Marketplace with ${res.data.slots.length} open slot(s).`
      );
      return res;
    },
    [state, pushToast]
  );

  return {
    state,
    now,
    toasts,
    dismissToast,
    switchMember,
    resetDemo,
    bookSlot: handleBookSlot,
    cancelBooking: handleCancelBooking,
    completeBooking: handleCompleteBooking,
    rateBooking: handleRateBooking,
    createOffer: handleCreateOffer,
  };
}
