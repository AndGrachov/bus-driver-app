/**
 * Demo control standing in for a push from dispatch: each press delivers the
 * next prepared update. The phone buzzes as a real push would, so the driver
 * knows to look at the list.
 */
import { dispatcherUpdateReceived, selectDispatcherUpdates } from '@/features/assignments';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { alertFeedback } from '@/shared/lib/haptics';

export type DispatcherSimulation = {
  /** "1 of 2 updates sent". */
  progress: string;
  canSend: boolean;
  send: () => void;
};

export function useDispatcherSimulation(): DispatcherSimulation {
  const dispatch = useAppDispatch();
  const { received, total } = useAppSelector(selectDispatcherUpdates);
  const canSend = received < total;
  return {
    progress: `${received} of ${total} updates sent`,
    canSend,
    send: () => {
      if (!canSend) return;
      dispatch(dispatcherUpdateReceived());
      alertFeedback();
    },
  };
}
