import { useState } from 'react';

export type Parsed<T> = { ok: true; value: T } | { ok: false };

export interface DraftOptions<T> {
  /** The stored value. */
  value: T;
  /** What incomplete or invalid text stores (e.g. '' or null). */
  empty: T;
  format: (value: T) => string;
  /** Text → value; `ok: false` while the text is incomplete or not valid. */
  parse: (text: string) => Parsed<T>;
  onChange: (value: T) => void;
  /** Rewrite typed text, e.g. insert date slashes. Gets the new and the previous text. */
  normalize?: (next: string, previous: string) => string;
  /** Re-format the text when this changes (e.g. the date order of another form version). */
  formatKey?: string;
}

/**
 * Inputs whose typed text is not the stored value (dates, years, decimals). The text stays as
 * typed while it is incomplete; the profile only ever receives a valid value or `empty`, so the
 * saved data always passes the schema. Outside changes (a file opened, a version switched)
 * replace the text unless it already means the new value.
 */
export function useDraftValue<T>({
  value,
  empty,
  format,
  parse,
  onChange,
  normalize,
  formatKey,
}: DraftOptions<T>) {
  const [text, setText] = useState(() => format(value));
  const [synced, setSynced] = useState({ value, formatKey });
  const [invalid, setInvalid] = useState(false);

  const meaning = (t: string): T => {
    const p = parse(t);
    return p.ok ? p.value : empty;
  };

  if (!Object.is(synced.value, value) || synced.formatKey !== formatKey) {
    setSynced({ value, formatKey });
    if (synced.formatKey !== formatKey || !Object.is(meaning(text), value)) {
      setText(format(value));
      setInvalid(false);
    }
  }

  const change = (raw: string) => {
    const next = normalize ? normalize(raw, text) : raw;
    setText(next);
    const p = parse(next);
    if (p.ok) setInvalid(false);
    const v = p.ok ? p.value : empty;
    if (!Object.is(v, value)) onChange(v);
  };

  const blur = () => {
    const p = parse(text);
    setInvalid(!p.ok);
    if (p.ok) setText(format(p.value));
  };

  return { text, invalid, change, blur };
}
