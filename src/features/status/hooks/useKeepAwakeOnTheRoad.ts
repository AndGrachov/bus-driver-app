/**
 * Keeps the screen on while the driver has a job on the road (on the way,
 * at the pickup or driving), so a glance at the phone in its cradle never
 * needs an unlock. Released as soon as no job is active, to spare the battery.
 */
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

import { isOnTheRoad } from '../lib/machine';
import { selectStatusLookup } from '../model/slice';

import { selectAssignments, statusOf } from '@/features/assignments';
import { useAppSelector } from '@/store/hooks';

const KEEP_AWAKE_TAG = 'on-the-road';

/** Not every browser supports a wake lock; a dimming screen is all that happens then. */
const ignore = (): undefined => undefined;

export function useKeepAwakeOnTheRoad(): void {
  const assignments = useAppSelector(selectAssignments);
  const lookup = useAppSelector(selectStatusLookup);
  const onTheRoad = assignments.some((a) => isOnTheRoad(statusOf(a, lookup)));

  useEffect(() => {
    if (!onTheRoad) return;
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(ignore);
    return () => {
      deactivateKeepAwake(KEEP_AWAKE_TAG).catch(ignore);
    };
  }, [onTheRoad]);
}
