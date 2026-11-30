/**
 * The current time, refreshed on an interval and whenever the app returns to
 * the foreground — so "in 25 min" is right the moment the driver unlocks the
 * phone, not up to a minute later.
 */
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/** Countdowns show whole minutes; half a minute keeps them at most 30 s stale. */
export const NOW_TICK_MS = 30_000;

export function useNow(intervalMs: number = NOW_TICK_MS): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const timer = setInterval(tick, intervalMs);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') tick();
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [intervalMs]);

  return now;
}
