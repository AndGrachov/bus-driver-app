/**
 * The "How late will you be?" sheet. Rendered once at screen level, outside
 * any scrolling list or pressable card.
 */
import type { DelayReportControl } from '../../hooks/useDelayReport';

import { OptionSheet } from '@/shared/ui';

type Props = { sheet: DelayReportControl['sheet'] };

export function DelaySheet({ sheet }: Props) {
  return (
    <OptionSheet
      visible={sheet.visible}
      title="How late will you be?"
      body="Dispatch is told straight away. You can update it if things change."
      options={sheet.options}
      cancelLabel="I'm on time"
      onCancel={sheet.onCancel}
    />
  );
}
