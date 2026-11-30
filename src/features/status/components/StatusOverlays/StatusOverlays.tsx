/**
 * The screen-level parts of a status control: the undo snackbar after a step
 * and the "Complete trip" confirmation. Rendered once at the bottom of a
 * screen, outside any scrolling list, so they stay put while the list moves.
 */
import type { StatusControl } from '../../hooks/useStatusControl';

import { ConfirmSheet, Snackbar } from '@/shared/ui';

type Props = Pick<StatusControl, 'undo' | 'confirm'>;

export function StatusOverlays({ undo, confirm }: Props) {
  return (
    <>
      {undo ? <Snackbar message={undo.message} actionLabel="Undo" onAction={undo.onUndo} /> : null}
      <ConfirmSheet
        visible={confirm.visible}
        title={confirm.title}
        body={confirm.body}
        confirmLabel="Complete trip"
        cancelLabel="Not yet"
        onConfirm={confirm.onConfirm}
        onCancel={confirm.onCancel}
      />
    </>
  );
}
