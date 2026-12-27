import { useId, type ReactNode } from 'react';

/**
 * A titled group of fields inside a wizard section. Uses a container query so fields sit in two
 * columns when the card is wide enough, whatever the screen size (plan §6.3).
 */
export function FieldSection({
  title,
  hint,
  children,
}: {
  title: ReactNode;
  hint?: ReactNode;
  children: ReactNode;
}) {
  const id = useId();
  return (
    <section
      aria-labelledby={id}
      className="border-line @container grid grid-cols-1 gap-4 border-t pt-6 first:border-t-0 first:pt-0"
    >
      <div>
        <h2 id={id} className="text-lg font-bold">
          {title}
        </h2>
        {hint && <p className="text-support mt-1 text-sm">{hint}</p>}
      </div>
      <div className="grid grid-cols-1 gap-4 @lg:grid-cols-2">{children}</div>
    </section>
  );
}
