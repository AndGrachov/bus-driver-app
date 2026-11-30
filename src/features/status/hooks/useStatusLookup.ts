/**
 * Current driver-reported status per job, for screens that pass it on to the
 * assignments feature (which never reads the status store itself).
 */
import type { StatusLookup } from '@/features/assignments';
import { useAppSelector } from '@/store/hooks';

import { selectStatusLookup } from '../model/slice';

export const useStatusLookup = (): StatusLookup => useAppSelector(selectStatusLookup);
