import type { ReactNode } from 'react';

export interface CheckboxFieldProps {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

export function CheckboxField({ label, checked, onChange, className }: CheckboxFieldProps) {
  return (
    <label
      className={`border-line flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 ${className ?? ''}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 shrink-0 accent-[var(--color-kapwa-brand-600)]"
      />
      <span className="text-sm font-semibold">{label}</span>
    </label>
  );
}
