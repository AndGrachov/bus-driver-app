import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

/** Dims the screen behind the sheet without hiding which job it is about. */
const BACKDROP = 'rgba(0, 0, 0, 0.55)';

export function useStyles() {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const styles = StyleSheet.create({
    root: { flex: 1, justifyContent: 'flex-end' },
    backdrop: { ...StyleSheet.absoluteFill, backgroundColor: BACKDROP },
    sheet: {
      gap: spacing.md,
      padding: spacing.xl,
      paddingBottom: spacing.xl + bottom,
      borderTopLeftRadius: radii.card,
      borderTopRightRadius: radii.card,
      backgroundColor: colors.surface,
    },
    text: { gap: spacing.xs, paddingBottom: spacing.sm },
    title: { ...type.screenTitle, color: colors.text },
    body: { ...type.body, fontFamily: fonts.bodyRegular, color: colors.muted },
  });
  return { styles };
}
