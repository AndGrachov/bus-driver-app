import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { spacing } from '@/shared/theme/tokens';
import { type } from '@/shared/theme/typography';

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    content: { padding: spacing.lg, paddingTop: spacing.xl, gap: spacing.xxl },
    header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    title: { ...type.screenTitle, color: colors.text },
    driver: { gap: spacing.xs / 2 },
    driverName: { ...type.place, color: colors.text },
    body: { ...type.body, color: colors.text },
    meta: { ...type.meta, color: colors.muted },
    control: { gap: spacing.sm },
    version: { ...type.meta, color: colors.muted, textAlign: 'center' },
  });
  return { styles };
}
