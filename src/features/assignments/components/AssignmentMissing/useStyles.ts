import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    root: { flex: 1, justifyContent: 'space-between', padding: spacing.xl },
    text: { flex: 1, justifyContent: 'center', gap: spacing.sm },
    title: { ...type.screenTitle, color: colors.text },
    body: { ...type.body, fontFamily: fonts.bodyRegular, color: colors.muted },
  });
  return { styles };
}
