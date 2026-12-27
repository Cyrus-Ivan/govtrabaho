import { isContact } from '@/forms/references';
import { createEmptyProfile, type Profile } from '@/model/profile';
import { validateReferences } from './references';

const TODAY = '2026-12-14';
function check(edit: (p: Profile) => void) {
  const p = createEmptyProfile();
  edit(p);
  return validateReferences(p, TODAY).map((i) => `${i.path}:${i.code}`);
}

describe('isContact', () => {
  it('accepts phone numbers, e-mail addresses, or both', () => {
    for (const ok of [
      '0917 123 4567',
      '+639171234567',
      '(02) 8123 4567',
      'maria@example.com',
      '0917 123 4567 / maria@example.com',
      '(02) 8123 4567 or maria@example.com',
    ])
      expect(isContact(ok), ok).toBe(true);
  });

  it('rejects anything else', () => {
    for (const bad of ['Maria', 'maria@', '123', 'Quezon City', '0917 123 4567 / call me'])
      expect(isContact(bad), bad).toBe(false);
  });
});

describe('validateReferences', () => {
  it('reports nothing for an empty draft', () => {
    expect(check(() => {})).toEqual([]);
  });

  it('accepts complete references, ID and dates', () => {
    expect(
      check((p) => {
        p.references[0] = {
          name: 'Maria L. Santos',
          address: 'Quezon City',
          contact: '0917 123 4567',
        };
        p.references[1] = { name: 'Jose Rizal', address: '', contact: 'jose@example.com' };
        p.declaration.governmentId = {
          type: 'Passport',
          number: 'P1234567A',
          issuedDate: '2020-01-15',
          issuedPlace: 'DFA Manila',
        };
        p.declaration.dateAccomplished = TODAY;
      }),
    ).toEqual([]);
  });

  it('flags a contact that is not a phone or e-mail and a missing name', () => {
    expect(
      check((p) => {
        p.references[2] = { name: '', address: 'Manila', contact: 'call me' };
      }),
    ).toEqual(['references.2.name:referenceName', 'references.2.contact:referenceContact']);
  });

  it('rejects dates in the future', () => {
    expect(
      check((p) => {
        p.declaration.governmentId.issuedDate = '2027-01-01';
        p.declaration.dateAccomplished = '2026-12-15';
      }),
    ).toEqual([
      'declaration.governmentId.issuedDate:dateFuture',
      'declaration.dateAccomplished:dateFuture',
    ]);
  });
});
