import { cn } from '@/lib/cn';

export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'transparent' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-hover active:bg-brand-active',
  secondary: 'bg-brand-weak text-brand-text hover:bg-surface-brand',
  outline: 'border border-line-strong bg-surface text-strong hover:bg-hover',
  transparent: 'border border-line-strong text-strong hover:bg-hover',
  ghost: 'text-strong hover:bg-hover',
  danger: 'bg-danger text-white hover:opacity-90',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-3 text-sm gap-1.5',
  md: 'min-h-11 px-4 text-base gap-2',
  lg: 'min-h-12 px-6 text-base sm:text-lg gap-2',
};

/** Shared class list so links can look like buttons. */
export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  extra?: string,
) {
  return cn(
    'inline-flex max-w-full min-w-0 items-center justify-center rounded-lg py-1 text-center leading-tight font-semibold wrap-anywhere transition-colors select-none',
    'disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    extra,
  );
}
