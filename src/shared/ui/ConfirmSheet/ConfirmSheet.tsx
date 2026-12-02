/**
 * Asks before an action that can't be taken lightly: the action as the
 * primary button, a way out under it.
 */
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { Button, ButtonVariant } from '../Button/Button';

type Props = {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmSheet({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <BottomSheet
      visible={visible}
      title={title}
      body={body}
      closeLabel={cancelLabel}
      onClose={onCancel}
    >
      <Button label={confirmLabel} onPress={onConfirm} />
      <Button label={cancelLabel} variant={ButtonVariant.secondary} onPress={onCancel} />
    </BottomSheet>
  );
}
