import type { ReactNode } from 'react';
import { CheckboxField } from './CheckboxField';

/**
 * "Not applicable" switch for an optional group (plan FR-1.4). When on, the group's fields are
 * hidden (their data is kept) and the export writes N/A. Counts as done for progress.
 */
export function NotApplicable({
  label,
  checked,
  onChange,
  children,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (na: boolean) => void;
  /** The group's fields, shown only while the switch is off. */
  children: ReactNode;
}) {
  return (
    <>
      <CheckboxField
        label={label}
        checked={checked}
        onChange={onChange}
        className="@lg:col-span-2"
      />
      {!checked && children}
    </>
  );
}
