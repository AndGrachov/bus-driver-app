import { THEME_MODE_LABEL, THEME_MODE_ORDER, themeModeHint } from '../index';

import { ThemeModes } from '@/shared/theme/theme';
import { ColorSchemes } from '@/shared/theme/tokens';

describe('theme setting labels', () => {
  it('offers Auto first, then Light and Dark', () => {
    expect(THEME_MODE_ORDER.map((mode) => THEME_MODE_LABEL[mode])).toEqual([
      'Auto',
      'Light',
      'Dark',
    ]);
  });

  it('says what Auto currently follows', () => {
    expect(themeModeHint(ThemeModes.system, ColorSchemes.dark)).toBe(
      'Follows your phone, now dark.',
    );
    expect(themeModeHint(ThemeModes.system, ColorSchemes.light)).toBe(
      'Follows your phone, now light.',
    );
  });
});
