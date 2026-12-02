import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    root: { flex: 1 },
    body: { flex: 1 },
    content: { padding: spacing.lg, paddingTop: spacing.xl, gap: spacing.lg },
    header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
    headerText: { flex: 1, gap: spacing.xs / 2 },
    subtitle: { ...type.meta, color: colors.muted },
    title: { ...type.screenTitle, color: colors.text },
    tiles: { flexDirection: 'row', gap: spacing.sm },
    tile: {
      flex: 1,
      minWidth: 0,
      padding: spacing.md + spacing.xs / 2,
      gap: spacing.xs / 2,
      borderRadius: radii.row,
      backgroundColor: colors.surface,
    },
    tileTime: { ...type.tileTime, color: colors.text },
    tileTimeHighlight: { color: colors.highlight },
    tilePlace: { ...type.meta, color: colors.text },
    facts: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.xs },
    fact: { flex: 1, minWidth: 0, gap: spacing.xs / 2 },
    factLabel: { ...type.meta, color: colors.muted },
    factValue: { ...type.body, fontFamily: fonts.bodyBold, color: colors.text },
    plate: { ...type.body, fontFamily: fonts.mono, color: colors.text },
    notes: {
      padding: spacing.lg,
      gap: spacing.xs,
      borderRadius: radii.row,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
    },
    notesLabel: { ...type.meta, fontFamily: fonts.bodySemi, color: colors.muted },
    notesText: { ...type.body, color: colors.text },
    section: { ...type.section, color: colors.text, paddingHorizontal: spacing.xs },
    panel: {
      padding: spacing.lg,
      gap: spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth * 2,
      borderTopColor: colors.line,
      backgroundColor: colors.surface,
    },
    secondaryActions: { flexDirection: 'row', gap: spacing.sm },
    secondaryAction: { flex: 1 },
  });
  return { styles };
}
