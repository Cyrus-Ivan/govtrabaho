import { REFERENCE_COUNT } from '@/forms/references';
import type { PdsVersionId } from '@/forms/versions';
import type { RenderContext } from '../context';
import { on, type Target } from '../target';

/**
 * Items 41–42 on page 4 (C4), checked against the official workbooks; the same cells in all three
 * versions. The date accomplished also goes in the DATE box at the foot of pages 1–3, whose cells
 * differ between versions.
 */
export const REFERENCES = {
  /** Rows 52–54: name A:E, address F, contact G:I. */
  row: (i: number) => ({
    name: on.C4(`A${52 + i}:E${52 + i}`),
    address: on.C4(`F${52 + i}`),
    contact: on.C4(`G${52 + i}:I${52 + i}`),
  }),
  idType: on.C4('D61'),
  idNumber: on.C4('D62:D63'),
  /** "Date/Place of Issuance:" as "date, place". */
  idIssuance: on.C4('D64:D65'),
} as const;

/** Where the date accomplished is printed: beside "DATE" on pages 1–3 and above "Date Accomplished". */
export const DATE_ACCOMPLISHED: Record<PdsVersionId, Target[]> = {
  'pds-2026': [on.C1('L60:N60'), on.C2('J47:M47'), on.C3('I50:K50'), on.C4('F64:I64')],
  'pds-2025': [on.C1('L60:N60'), on.C2('J47:K47'), on.C3('I50:K50'), on.C4('F64:I64')],
  'pds-2017': [on.C1('L60:N60'), on.C2('J47:M47'), on.C3('I51:K51'), on.C4('F64:I64')],
};

export function renderReferences(ctx: RenderContext) {
  const { put } = ctx;
  const p = ctx.profile;

  p.references.slice(0, REFERENCE_COUNT).forEach((r, i) => {
    const row = REFERENCES.row(i);
    put(row.name, r.name);
    put(row.address, r.address);
    put(row.contact, r.contact);
  });

  const id = p.declaration.governmentId;
  put(REFERENCES.idType, id.type);
  put(REFERENCES.idNumber, id.number);
  put(
    REFERENCES.idIssuance,
    [ctx.date(id.issuedDate), id.issuedPlace.trim()].filter(Boolean).join(', '),
  );

  const date = ctx.date(p.declaration.dateAccomplished);
  for (const target of DATE_ACCOMPLISHED[ctx.version]) {
    put(target, date);
    for (const sheet of ctx.continuationsOf(target.sheet)) put({ ...target, sheet }, date);
  }
}
