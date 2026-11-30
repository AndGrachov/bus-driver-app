/** Pills for the list, in the shape `useAssignmentList` takes. */
import { selectChangeBadges } from '../model/slice';

import type { BadgeLookup } from '@/features/assignments';
import { useAppSelector } from '@/store/hooks';

export const useChangeBadges = (): BadgeLookup => useAppSelector(selectChangeBadges);
