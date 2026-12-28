import { TEXT_MAX } from '@/model/constants';
import { createEmptyProfile } from '@/model/profile';
import { sha256Checksum } from './checksum';
import { base64ToBytes, bytesToBase64 } from './crypto';
import { decodeFile, encodeFile, FileError, type FileErrorCode } from './codec';
import { MAX_FILE_BYTES } from './format';
import { migrateProfile } from './migrations';

const PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
const noPassphrase = async () => {
  throw new Error('should not ask');
};

function sample() {
  const p = createEmptyProfile(new Date('2026-12-13T00:00:00Z'));
  p.personal.name = {
    surname: 'Dela Cruz',
    firstName: 'Juan',
    middleName: 'Santos',
    nameExtension: '',
  };
  p.declaration.photoAssetId = 'photo-1';
  return p;
}

async function expectCode(promise: Promise<unknown>, code: FileErrorCode) {
  await expect(promise).rejects.toSatisfy(
    (e: unknown) => e instanceof FileError && e.code === code,
  );
}

async function tamper(blob: Blob, edit: (json: Record<string, unknown>) => void): Promise<Blob> {
  const json = JSON.parse(await blob.text());
  edit(json);
  return new Blob([JSON.stringify(json)]);
}

describe('.govtrabaho codec', () => {
  it('round-trips a profile and its assets', async () => {
    const profile = sample();
    const blob = await encodeFile(profile, { 'photo-1': { type: 'image/png', data: PNG } });
    const json = JSON.parse(await blob.text());
    expect(json.format).toBe('govtrabaho');
    expect(json.app.version).toBe(__APP_VERSION__);
    expect(json.checksum).toMatch(/^sha256-/);

    const decoded = await decodeFile(blob, noPassphrase);
    expect(decoded.encrypted).toBe(false);
    expect(decoded.profile).toEqual(profile);
    expect(decoded.assets['photo-1']?.data).toBe(PNG);
  });

  it('round-trips the photo and e-signature together, also encrypted', async () => {
    const profile = sample();
    profile.declaration.signatureAssetId = 'sig-1';
    const JPEG = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
    const assets = {
      'photo-1': { type: 'image/jpeg' as const, data: JPEG },
      'sig-1': { type: 'image/png' as const, data: PNG },
    };
    for (const passphrase of [undefined, 'tama ito']) {
      const blob = await encodeFile(profile, assets, { passphrase, iterations: 1000 });
      const decoded = await decodeFile(blob, async () => passphrase ?? null);
      expect(decoded.profile.declaration).toMatchObject({
        photoAssetId: 'photo-1',
        signatureAssetId: 'sig-1',
      });
      expect(decoded.assets).toEqual(assets);
    }
  });

  it('round-trips with a passphrase and retries after a wrong one', async () => {
    const profile = sample();
    const blob = await encodeFile(profile, {}, { passphrase: 'tama ito', iterations: 1000 });
    const text = await blob.text();
    expect(text).not.toContain('Dela Cruz');
    expect(JSON.parse(text).encrypted).toBe(true);

    const answers = ['mali', 'tama ito'];
    const attempts: number[] = [];
    const decoded = await decodeFile(blob, async (attempt) => {
      attempts.push(attempt);
      return answers[attempt] ?? null;
    });
    expect(attempts).toEqual([0, 1]);
    expect(decoded.encrypted).toBe(true);
    expect(decoded.profile.personal.name.surname).toBe('Dela Cruz');
  });

  it('can be cancelled at the passphrase prompt', async () => {
    const blob = await encodeFile(sample(), {}, { passphrase: 'x', iterations: 1000 });
    await expectCode(
      decodeFile(blob, async () => null),
      'cancelled',
    );
  });

  it('detects tampering through the checksum', async () => {
    const blob = await tamper(await encodeFile(sample()), (j) => {
      (j.profile as { personal: { birthPlace: string } }).personal.birthPlace = 'Manila';
    });
    await expectCode(decodeFile(blob, noPassphrase), 'corrupt');
  });

  it('rejects files that are too large, not JSON, or not GovTrabaho files', async () => {
    const big = { size: MAX_FILE_BYTES + 1, text: async () => '{}' } as unknown as Blob;
    await expectCode(decodeFile(big, noPassphrase), 'too-large');
    await expectCode(decodeFile(new Blob(['hello']), noPassphrase), 'not-govtrabaho');
    await expectCode(decodeFile(new Blob(['{"format":"drawio"}']), noPassphrase), 'not-govtrabaho');
  });

  it('refuses files from a newer app version', async () => {
    const newerFormat = await tamper(await encodeFile(sample()), (j) => (j.formatVersion = 99));
    await expectCode(decodeFile(newerFormat, noPassphrase), 'newer-version');
    const newerSchema = await tamper(await encodeFile(sample()), (j) => (j.schemaVersion = 99));
    await expectCode(decodeFile(newerSchema, noPassphrase), 'newer-version');
  });

  it('rejects assets that are not images', async () => {
    const blob = await tamper(await encodeFile(sample()), (j) => {
      j.assets = { x: { type: 'image/png', data: 'data:text/html;base64,PHNjcmlwdD4=' } };
    });
    await expectCode(decodeFile(blob, noPassphrase), 'invalid');
    const svg = await tamper(await encodeFile(sample()), (j) => {
      j.assets = { x: { type: 'image/svg+xml', data: 'data:image/svg+xml;base64,PHN2Zz4=' } };
    });
    await expectCode(decodeFile(svg, noPassphrase), 'invalid');
  });

  it('rejects a profile that fails validation even with a valid checksum', async () => {
    const blob = await encodeFile(sample());
    const json = JSON.parse(await blob.text());
    json.profile.personal.birthDate = 'not a date';
    json.checksum = await sha256Checksum({ profile: json.profile, assets: json.assets });
    await expectCode(decodeFile(new Blob([JSON.stringify(json)]), noPassphrase), 'invalid');
  });

  it('refuses to write a file that could not be opened again', async () => {
    const profile = sample();
    profile.personal.name.surname = 'X'.repeat(TEXT_MAX + 1);
    await expectCode(encodeFile(profile), 'unsavable');
  });

  it('round-trips a complete Section I', async () => {
    const profile = sample();
    Object.assign(profile.personal, {
      birthDate: '1990-03-07',
      birthPlace: 'Quezon City',
      sexAtBirth: 'male',
      civilStatus: 'other',
      civilStatusOther: 'Annulled',
      heightM: 1.65,
      weightKg: 58,
      bloodType: 'O-',
      citizenship: { type: 'dual', dualBy: 'naturalization', country: 'Bahamas, The' },
      permanentSameAsResidential: true,
      mobile: '09171234567',
      email: 'juan@example.com',
    });
    profile.personal.ids.philsys = '1234-5678-9012-3456';
    profile.personal.residentialAddress.zipCode = '1105';
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.personal).toEqual(profile.personal);
  });

  it('round-trips Section II with children in order', async () => {
    const profile = sample();
    profile.family.spouse.na = true;
    profile.family.children.items = [
      { id: 'c1', fullName: 'Ben Dela Cruz', birthDate: '2012-08-15' },
      { id: 'c2', fullName: 'Ana Dela Cruz', birthDate: '2018-02-01' },
    ];
    profile.family.mother = {
      surname: 'Reyes',
      firstName: 'Rosa',
      middleName: '',
      nameExtension: '',
    };
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.family).toEqual(profile.family);
  });

  it('round-trips Section III', async () => {
    const profile = sample();
    profile.education = [
      {
        id: 'e1',
        level: 'elementary',
        school: 'Rizal Elementary School',
        degree: 'PRIMARY EDUCATION',
        fromYear: '1996',
        toYear: '2002',
        highestLevelUnits: '',
        yearGraduated: '2002',
        honors: 'With Honors',
      },
    ];
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.education).toEqual(profile.education);
  });

  it('round-trips Section IV in order, and its not-applicable flag', async () => {
    const profile = sample();
    profile.eligibility.items = [
      {
        id: 'el1',
        name: 'RA 1080 (Board/Bar)',
        rating: '85.50',
        examDate: '2015-08-15',
        examPlace: 'Manila',
        licenseNumber: '0123456',
        validUntil: '2027-08-15',
      },
      {
        id: 'el2',
        name: 'Career Service Professional',
        rating: '',
        examDate: '',
        examPlace: '',
        licenseNumber: '',
        validUntil: '',
      },
    ];
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.eligibility).toEqual(profile.eligibility);
    profile.eligibility.na = true;
    const again = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(again.profile.eligibility).toEqual(profile.eligibility);
  });

  it('keeps the form version and the letters chosen for the PDS, also encrypted', async () => {
    const profile = sample();
    profile.meta.pdsVersion = 'pds-2017';
    profile.meta.wesVersion = 'wes-2017';
    profile.meta.uppercase = false;
    const plain = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(plain.profile.meta).toEqual(profile.meta);
    const locked = await encodeFile(profile, {}, { passphrase: 'sikreto-ito', iterations: 1000 });
    expect((await decodeFile(locked, async () => 'sikreto-ito')).profile.meta).toEqual(
      profile.meta,
    );
  });

  it('opens a file from before the letters and empty lists could be chosen', async () => {
    const profile = sample();
    const { uppercase: _new, ...meta } = profile.meta;
    const { na: _na, ...other } = profile.other;
    const old = { ...profile, meta, other };
    const blob = await tamper(await encodeFile(profile), (json) => {
      json.profile = old;
    });
    const json = JSON.parse(await blob.text());
    json.checksum = await sha256Checksum({ profile: old, assets: {} });
    const decoded = await decodeFile(new Blob([JSON.stringify(json)]), noPassphrase);
    expect(decoded.profile.meta.uppercase).toBe(true);
    expect(decoded.profile.other.na).toEqual(profile.other.na);
  });

  it('round-trips Section V, including salary data the 2025 form does not print', async () => {
    const profile = sample();
    profile.meta.pdsVersion = 'pds-2025';
    profile.work.items = [
      {
        id: 'w1',
        from: '2023-02-01',
        to: '',
        present: true,
        positionTitle: 'Administrative Officer II',
        agency: 'Department of Education',
        monthlySalary: 21877.5,
        salaryGradeStep: '11-1',
        appointmentStatus: 'Permanent',
        governmentService: true,
      },
      {
        id: 'w2',
        from: '2019-06-03',
        to: '2023-01-31',
        present: false,
        positionTitle: 'Sales Associate',
        agency: 'SM Supermalls',
        monthlySalary: null,
        salaryGradeStep: '',
        appointmentStatus: 'Contractual',
        governmentService: false,
      },
    ];
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.work).toEqual(profile.work);
  });

  it('round-trips Section VI', async () => {
    const profile = sample();
    profile.voluntary.items = [
      {
        id: 'v1',
        organization: 'Philippine Red Cross, Bonifacio Drive, Manila',
        from: '2020-03-07',
        to: '2020-03-08',
        hours: 12.5,
        position: 'Volunteer',
      },
      { id: 'v2', organization: 'Gawad Kalinga', from: '', to: '', hours: null, position: '' },
    ];
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.voluntary).toEqual(profile.voluntary);
  });

  it('round-trips Section VII', async () => {
    const profile = sample();
    profile.learning.items = [
      {
        id: 'l1',
        title: 'Basic Course on Records Management',
        from: '2024-05-01',
        to: '2024-05-03',
        hours: 24,
        type: 'Technical',
        sponsor: 'Civil Service Commission',
      },
    ];
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.learning).toEqual(profile.learning);
  });

  it('round-trips Section VIII', async () => {
    const profile = sample();
    profile.other = {
      ...profile.other,
      skills: ['Public speaking', 'Playing the guitar'],
      distinctions: [],
      memberships: ['Philippine Association of Social Workers'],
    };
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.other).toEqual(profile.other);
  });

  it('round-trips items 34–40 with their follow-ups', async () => {
    const profile = sample();
    const q = profile.questions;
    q.q34a = { answer: false, details: 'Cousin, Municipal Mayor' };
    q.q34b = { answer: true, details: 'Cousin, Municipal Mayor' };
    q.q35b = {
      answer: true,
      details: 'Crim. Case No. 123',
      dateFiled: '2020-01-15',
      caseStatus: 'Dismissed',
    };
    q.q39 = { answer: true, details: '', country: 'Canada' };
    q.q40b = { answer: true, details: '', idNumber: 'PWD-123' };
    q.q40c = { answer: false, details: '' };
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.questions).toEqual(profile.questions);
  });

  it('round-trips references, the government ID and the date accomplished', async () => {
    const profile = sample();
    profile.references = [
      { name: 'Maria L. Santos', address: 'Quezon City', contact: '0917 123 4567' },
      { name: 'Jose Rizal', address: 'Calamba, Laguna', contact: 'jose@example.com' },
      { name: '', address: '', contact: '' },
    ];
    profile.declaration.governmentId = {
      type: 'Passport',
      number: 'P1234567A',
      issuedDate: '2020-01-15',
      issuedPlace: 'DFA Manila',
    };
    profile.declaration.dateAccomplished = '2026-12-01';
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.references).toEqual(profile.references);
    expect(decoded.profile.declaration).toEqual(profile.declaration);
  });

  it('round-trips the Work Experience Sheet', async () => {
    const profile = sample();
    profile.wes.targetPosition = 'Supervising Administrative Officer';
    profile.wes.entries = [
      {
        id: 'we1',
        workId: 'w1',
        include: true,
        officeUnit: 'Human Resource Management Division',
        supervisor: 'Maria Santos',
        agencyLocation: 'Pasig City',
        accomplishments: ['Cleared the backlog'],
        duties: ['Process appointments', 'Prepare reports'],
      },
    ];
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.wes).toEqual(profile.wes);
  });

  it('round-trips text at the maximum length', async () => {
    const profile = sample();
    profile.personal.name.surname = 'X'.repeat(TEXT_MAX);
    const decoded = await decodeFile(await encodeFile(profile), noPassphrase);
    expect(decoded.profile.personal.name.surname).toHaveLength(TEXT_MAX);
  });
});

describe('profile migrations', () => {
  it('applies registered steps in order', () => {
    const registry = {
      1: (p: Record<string, unknown>) => ({ ...p, a: 1 }),
      2: (p: Record<string, unknown>) => ({ ...p, b: 2 }),
    };
    expect(migrateProfile({ schemaVersion: 1 }, 1, 3, registry)).toEqual({
      schemaVersion: 3,
      a: 1,
      b: 2,
    });
  });

  it('fails when a step is missing', () => {
    expect(() => migrateProfile({}, 1, 2, {})).toThrow(/No migration/);
  });

  it('is a no-op at the current version', () => {
    expect(migrateProfile({ x: 1 }, 1)).toEqual({ x: 1 });
  });

  it('refuses a picture that declares enormous dimensions', async () => {
    const bytes = base64ToBytes(PNG.slice(PNG.indexOf(',') + 1));
    new DataView(bytes.buffer).setUint32(16, 60_000);
    new DataView(bytes.buffer).setUint32(20, 60_000);
    const data = `data:image/png;base64,${bytesToBase64(bytes)}`;
    const blob = await encodeFile(sample(), { 'photo-1': { type: 'image/png', data } });
    await expectCode(decodeFile(blob, noPassphrase), 'invalid');
  });

  it('refuses an encrypted file that asks for too many key rounds', async () => {
    const blob = await encodeFile(sample(), {}, { passphrase: 'secret-pass', iterations: 1000 });
    const slow = await tamper(blob, (j) => {
      (j.kdf as { iterations: number }).iterations = 10_000_000;
    });
    await expectCode(decodeFile(slow, noPassphrase), 'corrupt');
  });

  it('names the kind of document, opens files without one, and refuses kinds it does not know', async () => {
    const profile = sample();
    const blob = await encodeFile(profile);
    expect(JSON.parse(await blob.text()).kind).toBe('pds');
    const older = await tamper(blob, (j) => void delete j.kind);
    expect((await decodeFile(older, noPassphrase)).profile).toEqual(profile);
    const other = await tamper(blob, (j) => void (j.kind = 'cover-letter'));
    await expectCode(decodeFile(other, noPassphrase), 'newer-version');
  });
});
