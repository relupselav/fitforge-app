import AsyncStorage from '@react-native-async-storage/async-storage';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import type { PerformedSet } from '@/data/logs';
import { queryKeys } from '@/data/query-keys';
import type { WeightUnit } from '@/lib/weight';

const STORAGE_KEY = 'fitforge.session-draft';

/** What the reps and weight inputs of one exercise hold. */
export type SetInput = { reps: number; weight: number; unit: WeightUnit };

/**
 * A session in progress, written to the device after every set so it survives the app being
 * closed or the phone switching off. Only one exists at a time; it is removed once the session
 * is saved or discarded.
 */
export type SessionDraft = {
  workoutId: string;
  /** Shown on the "interrupted session" card without loading the routine. */
  workoutName: string;
  /** When the session's timer started (ms since epoch); also the date it is logged under. */
  startedAt: number;
  /** Time left out of the duration (ms): gaps while the session was interrupted. */
  pausedMs: number;
  /** When the draft was last written (ms since epoch), i.e. the last change to its sets. */
  savedAt: number;
  performed: PerformedSet[];
  inputs: Record<string, SetInput>;
};

/** Gap since the last change after which reopening a session counts as resuming an interruption. */
const INTERRUPTION_MS = 15 * 60 * 1000;

/** Duration of a draft in seconds, counting up to `until` and leaving out the paused time. */
export const draftDurationSeconds = (draft: SessionDraft, until: number) =>
  Math.max(0, Math.round((until - draft.startedAt - draft.pausedMs) / 1000));

/**
 * The draft prepared for resuming at `now`: if it was left for a long while (the phone died,
 * the app was closed), that gap is paused rather than counted as training time.
 */
export function resumeDraft(draft: SessionDraft, now: number): SessionDraft {
  const gap = now - draft.savedAt;
  return gap > INTERRUPTION_MS ? { ...draft, pausedMs: draft.pausedMs + gap, savedAt: now } : draft;
}

/** The saved draft, or null. Unreadable data counts as no draft. */
export function useSessionDraft() {
  return useQuery({
    queryKey: queryKeys.sessionDraft,
    queryFn: async (): Promise<SessionDraft | null> => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        return raw ? (JSON.parse(raw) as SessionDraft) : null;
      } catch {
        return null;
      }
    },
    // Only this device writes it, always through `useWriteSessionDraft`.
    staleTime: Infinity,
  });
}

/**
 * Saves (or, with null, removes) the draft on the device and in the query cache, so the
 * routines screen sees it at once.
 */
export function useWriteSessionDraft() {
  const queryClient = useQueryClient();
  return useCallback(
    async (draft: SessionDraft | null) => {
      queryClient.setQueryData(queryKeys.sessionDraft, draft);
      if (draft) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      else await AsyncStorage.removeItem(STORAGE_KEY);
    },
    [queryClient],
  );
}
