/**
 * The pending dispatcher change for one job and how the driver confirms it.
 */
import { changeAcknowledged, selectPendingChange } from '../model/slice';
import type { PendingChange } from '../lib/changes';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { tapFeedback } from '@/shared/lib/haptics';

export type DispatcherChangeModel = {
  change: PendingChange;
  onAcknowledge: () => void;
} | null;

export function useDispatcherChange(id: string): DispatcherChangeModel {
  const dispatch = useAppDispatch();
  const change = useAppSelector((state) => selectPendingChange(state, id));
  if (!change) return null;
  return {
    change,
    onAcknowledge: () => {
      tapFeedback();
      dispatch(changeAcknowledged({ id: change.id, revision: change.revision }));
    },
  };
}
