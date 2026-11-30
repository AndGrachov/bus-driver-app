import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing, touch } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

const PRESSED_OPACITY = 0.7;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    overlay: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      bottom: spacing.lg,
    },
    bar: {
      minHeight: touch.min + spacing.sm,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingLeft: spacing.lg,
      paddingRight: spacing.xs,
      borderRadius: radii.row,
      // Inverted: text colour as the surface, background colour as the text.
      backgroundColor: colors.text,
    },
    message: { ...type.body, color: colors.bg, flex: 1 },
    action: {
      minHeight: touch.min,
      minWidth: touch.min,
      paddingHorizontal: spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: { opacity: PRESSED_OPACITY },
    actionLabel: { ...type.body, fontFamily: fonts.bodyBold, color: colors.bg },
  });
  return { styles };
}
