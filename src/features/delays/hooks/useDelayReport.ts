/**
 * "Running late" for one job: whether it can be reported now, what dispatch
 * was last told, and the sheet with the delay options.
 */
import { useState } from 'react';

import {
  canReportDelay,
  DELAY_OPTIONS,
  delayLabel,
  delayNotice,
  isReportCurrent,
} from '../lib/delays';
import { delayReported, selectDelayReport } from '../model/slice';

import {
  type Assignment,
  type AssignmentStatusValue,
  selectOperatorOffset,
} from '@/features/assignments';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { tapFeedback } from '@/shared/lib/haptics';
import { useNow } from '@/shared/lib/useNow';
import type { SheetOption } from '@/shared/ui';

export type DelayReportControl = {
  /** Opens the sheet; null once the driver is at the pickup. */
  onReport: (() => void) | null;
  /** What dispatch was last told, while it still matters. */
  notice: string | null;
  sheet: { visible: boolean; options: SheetOption[]; onCancel: () => void };
};

export function useDelayReport(
  assignment: Assignment | null,
  status: AssignmentStatusValue | null,
): DelayReportControl {
  const dispatch = useAppDispatch();
  const [visible, setVisible] = useState(false);
  const offset = useAppSelector(selectOperatorOffset);
  const report = useAppSelector((state) =>
    assignment ? selectDelayReport(state, assignment.id) : null,
  );
  const now = useNow();
  const open = assignment !== null && status !== null && canReportDelay(assignment, status, now);

  return {
    onReport: open ? () => setVisible(true) : null,
    notice:
      open && report && isReportCurrent(report, assignment) ? delayNotice(report, offset) : null,
    sheet: {
      visible: visible && open,
      onCancel: () => setVisible(false),
      options: DELAY_OPTIONS.map((minutes) => ({
        key: String(minutes),
        label: delayLabel(minutes),
        onSelect: () => {
          setVisible(false);
          if (!assignment) return;
          tapFeedback();
          dispatch(
            delayReported({
              id: assignment.id,
              minutes,
              revision: assignment.revision,
            }),
          );
        },
      })),
    },
  };
}
