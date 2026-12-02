/**
 * The frame every bottom sheet shares: a dimmed backdrop, a sheet pinned to
 * the bottom (the thumb zone) with a title and an optional explanation, and
 * the sheet's buttons as children. Built on `Modal` rather than `Alert`, so
 * it looks the same on iOS, Android and web and its buttons get the app's
 * touch sizes. Tapping the backdrop or the system back gesture closes it.
 */
import type { ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Text } from '../Text/Text';

import { useStyles } from './useStyles';

type Props = {
  visible: boolean;
  title: string;
  body?: string;
  /** Read by screen readers on the backdrop, which closes the sheet. */
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
};

export function BottomSheet({ visible, title, body, closeLabel, onClose, children }: Props) {
  const { styles } = useStyles();
  return (
    // Translucent system bars: on Android the backdrop also dims the status bar
    // instead of leaving a light strip above it.
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={styles.root}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
        />
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={styles.text}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {body ? <Text style={styles.body}>{body}</Text> : null}
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}
