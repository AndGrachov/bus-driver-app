/**
 * Auto / Light / Dark as one segmented control: every option visible at once,
 * one tap to switch, each segment a full 48 pt target. Read by screen readers
 * as a radio group.
 */
import { Pressable, View } from 'react-native';

import { THEME_MODE_LABEL, THEME_MODE_ORDER } from '../../lib/labels';

import { useStyles } from './useStyles';

import type { ThemeMode } from '@/shared/theme/theme';
import { Text } from '@/shared/ui';

type Props = { mode: ThemeMode; onChange: (mode: ThemeMode) => void };

export function ThemeModePicker({ mode, onChange }: Props) {
  const { styles } = useStyles();
  return (
    <View style={styles.track} accessibilityRole="radiogroup" accessibilityLabel="Theme">
      {THEME_MODE_ORDER.map((option) => {
        const selected = option === mode;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={THEME_MODE_LABEL[option]}
            onPress={() => onChange(option)}
            style={({ pressed }) => [
              styles.segment,
              selected && styles.selected,
              pressed && !selected && styles.pressed,
            ]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>
              {THEME_MODE_LABEL[option]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
