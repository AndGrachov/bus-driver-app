/**
 * Small rounded tag that flags a row or card ("Changed", "New"). `accent` is a
 * yellow fill for neutral surfaces; `inverse` is dark-on-yellow for use inside
 * the yellow next-up band, where a second yellow would disappear.
 */
import { View } from 'react-native';

import { Text } from '../Text/Text';

import { useStyles } from './useStyles';

export const PillTone = { accent: 'accent', inverse: 'inverse' } as const;
export type PillToneValue = (typeof PillTone)[keyof typeof PillTone];

type Props = { label: string; tone?: PillToneValue };

export function Pill({ label, tone = PillTone.accent }: Props) {
  const { styles } = useStyles();
  const inverse = tone === PillTone.inverse;
  return (
    <View style={[styles.pill, inverse ? styles.inverse : styles.accent]}>
      <Text style={[styles.label, inverse ? styles.inverseLabel : styles.accentLabel]}>{label}</Text>
    </View>
  );
}
