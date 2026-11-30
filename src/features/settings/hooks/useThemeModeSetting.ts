/**
 * The theme picker's state: the saved mode, the change handler, and a hint
 * that says what "Auto" currently resolves to.
 */
import { themeModeHint } from '../lib/labels';
import { selectThemeMode, themeModeChanged } from '../model/slice';

import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { tapFeedback } from '@/shared/lib/haptics';
import type { ThemeMode } from '@/shared/theme/theme';
import { useTheme } from '@/shared/theme/ThemeProvider';

export type ThemeModeSetting = {
  mode: ThemeMode;
  hint: string;
  onChange: (mode: ThemeMode) => void;
};

export function useThemeModeSetting(): ThemeModeSetting {
  const dispatch = useAppDispatch();
  const mode = useAppSelector(selectThemeMode);
  const { scheme } = useTheme();
  return {
    mode,
    hint: themeModeHint(mode, scheme),
    onChange: (next) => {
      if (next === mode) return;
      tapFeedback();
      dispatch(themeModeChanged(next));
    },
  };
}
