/**
 * Saves the persisted slices to the device and restores them on launch.
 *
 * - One storage key holds a versioned envelope with every persisted slice, so
 *   a save is a single atomic write.
 * - Each slice is validated with its own zod schema on restore: a broken or
 *   outdated slice falls back to its defaults without wiping the others.
 * - Saving is immediate, not debounced: a status change must survive the
 *   driver locking the phone a second later, and the payload is tiny. Writes
 *   are chained, so a slower earlier write can never land after a later one.
 * - Nothing is written before hydration finishes, otherwise defaults would
 *   overwrite the saved state on launch.
 *
 * - Only the fields a slice's schema names are written, so a slice can keep
 *   session-only fields next to saved ones.
 *
 * To persist a new slice, add its schema to `persistedSchemas`.
 */
import { createListenerMiddleware } from '@reduxjs/toolkit';
import { z } from 'zod';

import { appReset, stateRehydrated } from './actions';
import { hydrationStarted, HydrationStatus } from './hydrationSlice';
import type { AppThunk, RootState } from './store';

import { assignmentsStateSchema, isScheduleOver, selectSchedule } from '@/features/assignments';
import { authStateSchema } from '@/features/auth';
import { delaysStateSchema } from '@/features/delays';
import { dispatcherChangesStateSchema } from '@/features/dispatcher-changes';
import { settingsStateSchema } from '@/features/settings';
import { statusStateSchema } from '@/features/status';
import { readJson, writeJson } from '@/shared/lib/storage';

export const STORAGE_KEY = 'bus-driver-app/state';

/** Bump when a persisted shape changes incompatibly; older saves are dropped. */
export const PERSIST_VERSION = 1;

const persistedSchemas = {
  assignments: assignmentsStateSchema,
  auth: authStateSchema,
  delays: delaysStateSchema,
  dispatcherChanges: dispatcherChangesStateSchema,
  settings: settingsStateSchema,
  status: statusStateSchema,
} as const;

type PersistedName = keyof typeof persistedSchemas;
const persistedNames = Object.keys(persistedSchemas) as PersistedName[];

export type PersistedSnapshot = Partial<{
  [K in PersistedName]: z.infer<(typeof persistedSchemas)[K]>;
}>;

const envelopeSchema = z.object({
  version: z.number(),
  state: z.record(z.string(), z.unknown()),
});

/** Reads and validates the saved state; anything unusable becomes `{}`. */
export async function readPersisted(): Promise<PersistedSnapshot> {
  let raw: unknown;
  try {
    raw = await readJson(STORAGE_KEY);
  } catch {
    return {};
  }
  const envelope = envelopeSchema.safeParse(raw);
  if (!envelope.success || envelope.data.version !== PERSIST_VERSION) return {};

  const snapshot: Record<string, unknown> = {};
  for (const name of persistedNames) {
    const parsed = persistedSchemas[name].safeParse(envelope.data.state[name]);
    if (parsed.success) snapshot[name] = parsed.data;
  }
  return snapshot as PersistedSnapshot;
}

/** zod objects drop unknown keys on parse, which trims session-only fields. */
const pickPersisted = (state: RootState): PersistedSnapshot =>
  Object.fromEntries(
    persistedNames.map((name) => [name, persistedSchemas[name].parse(state[name])]),
  ) as PersistedSnapshot;

/**
 * Restores saved state once; repeated calls (StrictMode effects) are no-ops.
 * A demo week that is entirely over (opened again days later) is replaced by
 * a fresh one, the same as "Reset demo data", instead of an empty list.
 */
export const hydrateStore = (): AppThunk<Promise<void>> => async (dispatch, getState) => {
  if (getState().hydration.status !== HydrationStatus.idle) return;
  dispatch(hydrationStarted());
  dispatch(stateRehydrated(await readPersisted()));
  if (isScheduleOver(selectSchedule(getState()), new Date())) dispatch(appReset());
};

let pendingWrite: Promise<void> = Promise.resolve();

/**
 * Queues a write of the state as it is when the write runs, so writes land in
 * order and the last one always carries the latest state.
 */
const saveState = (getState: () => RootState): Promise<void> => {
  pendingWrite = pendingWrite
    .catch(() => undefined)
    .then(() =>
      writeJson(STORAGE_KEY, {
        version: PERSIST_VERSION,
        state: pickPersisted(getState()),
      }),
    );
  return pendingWrite;
};

/**
 * Resets the demo data (see `appReset`) and saves the result straight away:
 * the save must not depend on whether anything visibly changed.
 */
export const resetAppData = (): AppThunk<Promise<void>> => async (dispatch, getState) => {
  dispatch(appReset());
  await saveState(getState);
};

/** A fresh middleware per store, so tests get isolated instances. */
export function createPersistenceMiddleware() {
  const listener = createListenerMiddleware();
  listener.startListening({
    predicate: (action, current, previous) => {
      const state = current as RootState;
      const before = previous as RootState;
      if (state.hydration.status !== HydrationStatus.done) return false;
      if (stateRehydrated.match(action)) return false;
      return persistedNames.some((name) => state[name] !== before[name]);
    },
    effect: async (_action, api) => {
      await saveState(() => api.getState() as RootState);
    },
  });
  return listener.middleware;
}
