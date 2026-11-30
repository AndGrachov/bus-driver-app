import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, touch } from '@/shared/theme/tokens';

const PRESSED_OPACITY = 0.7;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    button: {
      width: touch.min,
      height: touch.min,
      borderRadius: radii.button,
      borderWidth: StyleSheet.hairlineWidth * 2,
      borderColor: colors.line,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: { opacity: PRESSED_OPACITY },
  });
  return { styles, colors };
}
