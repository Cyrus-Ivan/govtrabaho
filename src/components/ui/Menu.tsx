import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Check } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const MenuRoot = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;
export const MenuRadioGroup = DropdownMenu.RadioGroup;
export const MenuSub = DropdownMenu.Sub;

const panel =
  'z-50 min-w-56 max-w-(--radix-dropdown-menu-content-available-width) rounded-xl border border-line bg-surface p-1.5 text-strong shadow-lg ' +
  'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95';

export function MenuContent({
  className,
  children,
  ...props
}: ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        sideOffset={6}
        collisionPadding={8}
        className={cn(panel, className)}
        {...props}
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

const itemClass =
  'flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm outline-none ' +
  'data-[highlighted]:bg-hover data-[disabled]:cursor-default data-[disabled]:opacity-50';

export function MenuItem({
  className,
  icon,
  hint,
  children,
  ...props
}: ComponentProps<typeof DropdownMenu.Item> & { icon?: ReactNode; hint?: ReactNode }) {
  return (
    <DropdownMenu.Item className={cn(itemClass, className)} {...props}>
      {icon && <span className="text-support [&>svg]:size-4">{icon}</span>}
      <span className="min-w-0 flex-1 py-1">{children}</span>
      {hint && <span className="text-support shrink-0 text-xs">{hint}</span>}
    </DropdownMenu.Item>
  );
}

export function MenuRadioItem({
  className,
  children,
  ...props
}: ComponentProps<typeof DropdownMenu.RadioItem>) {
  return (
    <DropdownMenu.RadioItem className={cn(itemClass, 'relative pl-8', className)} {...props}>
      <DropdownMenu.ItemIndicator className="absolute left-2.5">
        <Check className="text-brand-text size-4" aria-hidden />
      </DropdownMenu.ItemIndicator>
      {children}
    </DropdownMenu.RadioItem>
  );
}

export function MenuLabel({ children }: { children: ReactNode }) {
  return (
    <DropdownMenu.Label className="text-support px-2.5 pt-2 pb-1 text-xs font-semibold tracking-wide uppercase">
      {children}
    </DropdownMenu.Label>
  );
}

export function MenuSeparator() {
  return <DropdownMenu.Separator className="bg-line my-1 h-px" />;
}

export function MenuSubTrigger({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <DropdownMenu.SubTrigger className={cn(itemClass, 'data-[state=open]:bg-hover')}>
      {icon && <span className="text-support [&>svg]:size-4">{icon}</span>}
      <span className="flex-1">{children}</span>
      <span aria-hidden className="text-support">
        ›
      </span>
    </DropdownMenu.SubTrigger>
  );
}

export function MenuSubContent({ children }: { children: ReactNode }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.SubContent sideOffset={4} collisionPadding={8} className={panel}>
        {children}
      </DropdownMenu.SubContent>
    </DropdownMenu.Portal>
  );
}

/** A menu item that renders its single child (e.g. a router Link) as the item element. */
export function MenuLinkItem({ children }: { children: ReactNode }) {
  return (
    <DropdownMenu.Item asChild className={itemClass}>
      {children}
    </DropdownMenu.Item>
  );
}
