import { StyleSheet } from 'react-native';

import { useTheme } from '@/shared/theme/ThemeProvider';
import { radii, spacing } from '@/shared/theme/tokens';
import { fonts, type } from '@/shared/theme/typography';

/** The yellow frame ties the band and the card into one object. */
const CARD_BORDER = 2;
const PRESSED_OPACITY = 0.85;

export function useStyles() {
  const { colors } = useTheme();
  const styles = StyleSheet.create({
    card: {
      borderRadius: radii.card,
      borderWidth: CARD_BORDER,
      borderColor: colors.accent,
      backgroundColor: colors.surface,
      overflow: 'hidden',
    },
    pressed: { opacity: PRESSED_OPACITY },
    band: {
      backgroundColor: colors.accent,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm + spacing.xs / 2,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: spacing.sm,
    },
    bandLabel: { ...type.body, fontFamily: fonts.bodyBold, color: colors.onAccent, flexShrink: 1 },
    body: { padding: spacing.lg, gap: spacing.lg },
    // The two halves read as one body: the gap between them is the body's own gap.
    bodyTop: { paddingBottom: spacing.lg / 2 },
    bodyBottom: { paddingTop: spacing.lg / 2 },
    heroTime: { ...type.heroTime, color: colors.highlight },
    head: { gap: spacing.xs },
    place: { ...type.place, color: colors.text },
    destination: { ...type.body, color: colors.muted },
    facts: { flexDirection: 'row', gap: spacing.sm },
    factsWrapped: { flexWrap: 'wrap', rowGap: spacing.md },
    fact: { flex: 1, minWidth: 0, gap: spacing.xs / 2 },
    factFullWidth: { flexBasis: '100%' },
    factLabel: { ...type.meta, color: colors.muted },
    factValue: { ...type.body, fontFamily: fonts.bodyBold, color: colors.text },
    factMono: { ...type.body, fontFamily: fonts.mono, color: colors.text },
  });
  return { styles };
}
