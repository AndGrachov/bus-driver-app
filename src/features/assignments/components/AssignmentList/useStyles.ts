import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
    header: { gap: spacing.md, paddingTop: spacing.xl },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.md,
      paddingHorizontal: spacing.xs,
    },
    titleText: { flex: 1, gap: spacing.xs / 2 },
    date: { ...type.meta, color: colors.muted },
    title: { ...type.screenTitle, color: colors.text },
    section: {
      ...type.section,
      color: colors.text,
      paddingTop: spacing.xxl,
      paddingBottom: spacing.sm,
      paddingHorizontal: spacing.xs,
    },
    separator: { height: spacing.sm },
    note: {
      marginTop: spacing.sm,
      padding: spacing.xl,
      gap: spacing.xs,
      borderRadius: radii.card,
      backgroundColor: colors.surface,
    },
    noteTitle: { ...type.place, color: colors.text },
    noteBody: { ...type.body, fontFamily: fonts.bodyRegular, color: colors.muted },
  });
  return { styles };
}
