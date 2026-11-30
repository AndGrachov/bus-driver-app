/**
 * Bottom sheet that asks before an action that can't be taken lightly. Built
 * on `Modal` rather than `Alert`, so it looks the same on iOS, Android and
 * web, and its buttons get the app's touch sizes. Tapping the backdrop or the
 * system back gesture cancels.
 */
import { Modal, Pressable, Text, View } from 'react-native';

import { Button, ButtonVariant } from '../Button/Button';

import { useStyles } from './useStyles';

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
  const { styles } = useStyles();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.root}>
        <Pressable
          style={styles.backdrop}
          onPress={onCancel}
          accessibilityRole="button"
          accessibilityLabel={cancelLabel}
        />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.text}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Text style={styles.body}>{body}</Text>
          </View>
          <Button label={confirmLabel} onPress={onConfirm} />
          <Button label={cancelLabel} variant={ButtonVariant.secondary} onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
}
