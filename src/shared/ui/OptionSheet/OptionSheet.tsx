/**
 * Lets the driver pick one of a few answers ("About 10 min") with a single
 * tap each, plus a way out. Options are quiet buttons of equal weight: none
 * is the expected answer.
 */
import { BottomSheet } from '../BottomSheet/BottomSheet';
import { Button, ButtonVariant } from '../Button/Button';

export type SheetOption = { key: string; label: string; onSelect: () => void };

type Props = {
  visible: boolean;
  title: string;
  body?: string;
  options: readonly SheetOption[];
  cancelLabel: string;
  onCancel: () => void;
};

export function OptionSheet({ visible, title, body, options, cancelLabel, onCancel }: Props) {
  return (
    <BottomSheet
      visible={visible}
      title={title}
      body={body}
      closeLabel={cancelLabel}
      onClose={onCancel}
    >
      {options.map((option) => (
        <Button
          key={option.key}
          label={option.label}
          variant={ButtonVariant.secondary}
          onPress={option.onSelect}
        />
      ))}
      <Button label={cancelLabel} variant={ButtonVariant.secondary} onPress={onCancel} />
    </BottomSheet>
  );
}
