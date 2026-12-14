import { createEmptyProfile } from '@/model/profile';
import { sortChildrenByBirthDate } from './family';
import { validateFamily } from './validate/family';

const child = (id: string, birthDate: string, fullName = id) => ({ id, fullName, birthDate });

describe('sortChildrenByBirthDate', () => {
  it('puts the oldest first and keeps undated children at the end in their order', () => {
    const sorted = sortChildrenByBirthDate([
      child('c', ''),
      child('b', '2015-06-01'),
      child('d', ''),
      child('a', '2010-01-31'),
      child('b2', '2015-06-01'),
    ]);
    expect(sorted.map((c) => c.id)).toEqual(['a', 'b', 'b2', 'c', 'd']);
  });
});

describe('validateFamily', () => {
  const TODAY = '2026-12-14';

  it('reports nothing for an empty draft', () => {
    expect(validateFamily(createEmptyProfile(), TODAY)).toEqual([]);
  });

  it('flags a future birth date, a missing child name and a bad spouse telephone', () => {
    const p = createEmptyProfile();
    p.family.children.items = [child('x', '2030-01-01'), child('y', '2012-05-05', ' ')];
    p.family.spouse.telephone = 'none';
    expect(validateFamily(p, TODAY).map((i) => `${i.path}:${i.code}`)).toEqual([
      'family.spouse.telephone:telephoneFormat',
      'family.children.x.birthDate:dateFuture',
      'family.children.y.fullName:childName',
    ]);
  });

  it('ignores sections marked not applicable', () => {
    const p = createEmptyProfile();
    p.family.children = { na: true, items: [child('x', '2030-01-01')] };
    p.family.spouse.na = true;
    p.family.spouse.telephone = 'none';
    expect(validateFamily(p, TODAY)).toEqual([]);
  });
});
