/**
 * App-wide actions that every persisted slice reacts to. They live apart from
 * the store setup so feature slices can import them without an import cycle.
 */
import { createAction } from '@reduxjs/toolkit';

import type { PersistedSnapshot } from './persistence';

/** Saved state restored from the device; slices take their part if present. */
export const stateRehydrated = createAction<PersistedSnapshot>('app/stateRehydrated');

/**
 * "Reset demo data": the driver's work on the schedule (statuses, received
 * dispatcher updates, acknowledged changes) goes back to the start. The
 * session and preferences are kept, so a demo can restart without signing in.
 */
export const appReset = createAction('app/reset');
