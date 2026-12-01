/**
 * Keeps the screen on while the driver has a job on the road (on the way,
 * at the pickup or driving), so a glance at the phone in its cradle never
 * needs an unlock. Released as soon as no job is active, to spare the battery,
 * and also once a job left on the road is well past its end time: a trip the
 * driver forgot to complete must not keep the screen on all day.
 */
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

import { isOnTheRoad } from '../lib/machine';
import { selectStatusLookup } from '../model/slice';

import { selectAssignments, statusOf } from '@/features/assignments';
import { useAppSelector } from '@/store/hooks';
import { toEpoch } from '@/shared/lib/time';
import { useNow } from '@/shared/lib/useNow';

const KEEP_AWAKE_TAG = 'on-the-road';

/** How long after a job's planned end it still counts as on the road (overruns happen). */
export const ON_THE_ROAD_GRACE_MS = 60 * 60_000;

/** Not every browser supports a wake lock; a dimming screen is all that happens then. */
const ignore = (): undefined => undefined;

export function useKeepAwakeOnTheRoad(): void {
  const assignments = useAppSelector(selectAssignments);
  const lookup = useAppSelector(selectStatusLookup);
  const now = useNow().getTime();
  const onTheRoad = assignments.some(
    (a) => isOnTheRoad(statusOf(a, lookup)) && toEpoch(a.end.time) + ON_THE_ROAD_GRACE_MS > now,
  );

  useEffect(() => {
    if (!onTheRoad) return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(ignore);
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(ignore);
    };
  }, [onTheRoad]);
}
