import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    pill: {
      alignSelf: 'flex-start',
      borderRadius: radii.chip,
      paddingHorizontal: spacing.sm + spacing.xs / 2,
      paddingVertical: spacing.xs / 2,
    },
    accent: { backgroundColor: colors.accent },
    // The dark ink of the yellow band, so the pill reads as part of it in both themes.
    inverse: { backgroundColor: colors.onAccent },
    label: { ...type.meta, fontFamily: fonts.bodyBold },
    accentLabel: { color: colors.onAccent },
    inverseLabel: { color: colors.accent },
  });
  return { styles };
}
