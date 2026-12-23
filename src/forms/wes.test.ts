import { sampleProfile } from '@/test/sampleProfile';
import { applicantName, wesDate, wesDuration, wesRows, wesSheetEntries } from './wes';

describe('the Work Experience Sheet content', () => {
  it('writes dates the way each version’s sample does', () => {
    expect(wesDate('2011-02-11', 'wes-2025')).toBe('11 February 2011');
    expect(wesDate('2011-02-11', 'wes-2017')).toBe('February 11, 2011');
    expect(wesDate('', 'wes-2025')).toBe('');
  });

  it('uses Present for the current job', () => {
    const [current] = sampleProfile().work.items;
    expect(wesDuration(current!, 'wes-2025')).toBe('1 March 2021 – Present');
    expect(wesDuration(current!, 'wes-2017')).toBe('March 1, 2021 – Present');
  });

  it('lists only included jobs, most recent first, whatever the order in the PDS', () => {
    const p = sampleProfile();
    p.work.items.reverse();
    p.wes.entries.push({ ...p.wes.entries[0]!, id: 'we2', workId: 'w2' });
    expect(wesRows(p).map((r) => r.work.id)).toEqual(['w1', 'w2']);
    p.wes.entries[1]!.include = false;
    expect(wesRows(p).map((r) => r.work.id)).toEqual(['w1']);
  });

  it('ignores details of a job that was removed, and all of them when work is N/A', () => {
    const p = sampleProfile();
    p.work.items = p.work.items.filter((w) => w.id !== 'w1');
    expect(wesRows(p)).toEqual([]);
    const q = sampleProfile();
    q.work.na = true;
    expect(wesRows(q)).toEqual([]);
  });

  it('prints N/A for blank lines and leaves out blank bullets', () => {
    const p = sampleProfile();
    const entry = p.wes.entries[0]!;
    entry.officeUnit = ' ';
    entry.agencyLocation = '';
    entry.duties = ['Encode records', '   '];
    const [line] = wesSheetEntries(p);
    expect(line!.officeUnit).toBe('N/A');
    expect(line!.agency).toBe('Department of Education');
    expect(line!.duties).toEqual(['Encode records']);
  });

  it('prints the name first name first, in capitals', () => {
    expect(applicantName(sampleProfile())).toBe('JUANA SANTOS DELA CRUZ JR.');
  });
});
