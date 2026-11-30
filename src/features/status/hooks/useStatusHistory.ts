/**
 * The driver's recorded steps for one job, as rows ready to render, with
 * times in the operator's zone.
 */
import { type HistoryRow, historyRows } from '../lib/machine';
import { selectHistory } from '../model/slice';

import { selectOperatorOffset } from '@/features/assignments';
import { useAppSelector } from '@/store/hooks';

export function useStatusHistory(assignmentId: string): HistoryRow[] {
  const history = useAppSelector((state) => selectHistory(state, assignmentId));
  const offset = useAppSelector(selectOperatorOffset);
  return historyRows(history, offset);
}
