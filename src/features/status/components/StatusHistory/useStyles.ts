import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { spacing } from '@/shared/theme/tokens';
import { type } from '@/shared/theme/typography';

/** Keeps the step names in one column whatever the time. */
const TIME_COLUMN_MIN_WIDTH = 92;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    root: { gap: spacing.sm },
    title: { ...type.section, color: colors.text, paddingHorizontal: spacing.xs, paddingBottom: spacing.xs },
    row: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.md, paddingHorizontal: spacing.xs },
    time: { ...type.rowTime, color: colors.muted, minWidth: TIME_COLUMN_MIN_WIDTH },
    label: { ...type.body, color: colors.text, flex: 1 },
  });
  return { styles };
}
