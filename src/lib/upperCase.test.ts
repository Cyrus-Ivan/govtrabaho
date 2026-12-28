import { upperCaseAnswer } from './upperCase';

describe('upperCaseAnswer', () => {
  it('writes text in capital letters, with accents', () => {
    expect(upperCaseAnswer('Peña, Niño Jr.')).toBe('PEÑA, NIÑO JR.');
  });

  it('keeps email addresses as typed, also inside other text', () => {
    expect(upperCaseAnswer('juana@example.com')).toBe('juana@example.com');
    expect(upperCaseAnswer('Mobile 0917 123 4567/Juana.dc@mail.example.ph, or call')).toBe(
      'MOBILE 0917 123 4567/Juana.dc@mail.example.ph, OR CALL',
    );
    expect(upperCaseAnswer('Cook @ Aling Nena')).toBe('COOK @ ALING NENA');
  });

  it('keeps a letter whose capital the form cannot print', () => {
    expect(upperCaseAnswer('5 µg')).toBe('5 µG');
  });
});
