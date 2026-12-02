import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { type } from '@/shared/theme/typography';

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    section: { gap: spacing.sm },
    title: { ...type.section, color: colors.text, paddingHorizontal: spacing.xs },
    card: {
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: radii.card,
      backgroundColor: colors.surface,
    },
  });
  return { styles };
}
