import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

/** Same frame weight as the next-up card: this is the other thing to act on. */
const BANNER_BORDER = 2;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    banner: {
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radii.card,
      borderWidth: BANNER_BORDER,
      borderColor: colors.highlight,
      backgroundColor: colors.surface,
    },
    title: { ...type.section, color: colors.text },
    body: { ...type.body, color: colors.text },
    change: { gap: spacing.xs / 2 },
    label: { ...type.meta, color: colors.muted },
    before: {
      ...type.body,
      color: colors.muted,
      textDecorationLine: 'line-through',
    },
    after: { ...type.body, fontFamily: fonts.bodyBold, color: colors.text },
  });
  return { styles };
}
