/**
 * Asks before running an action: `ask` opens the confirmation, `confirm`
 * runs the action and closes it. Keeps the open/closed state out of the view.
 */
import { useState } from 'react';

export type ConfirmedAction = {
  visible: boolean;
  ask: () => void;
  confirm: () => void;
  cancel: () => void;
};

export function useConfirmedAction(action: () => void): ConfirmedAction {
  const [visible, setVisible] = useState(false);
  return {
    visible,
    ask: () => setVisible(true),
    confirm: () => {
      setVisible(false);
      action();
    },
    cancel: () => setVisible(false),
  };
}
