import { reportDetails, reportUrl } from './report';

describe('problem report', () => {
  afterEach(() => history.replaceState(null, '', '/'));

  it('leaves the document’s id out', () => {
    history.replaceState(null, '', '/pds/d/3f1c2b7a-0000-4000-8000-000000000000/family');
    const details = reportDetails();
    expect(details).toContain('Page: /pds/d/…/family');
    expect(details).not.toContain('3f1c2b7a');
  });

  it('fills in exactly the details that were shown', () => {
    const url = new URL(reportUrl('Browser: A & B\nPage: /help'));
    expect(url.pathname).toMatch(/\/issues\/new$/);
    expect(url.searchParams.get('device')).toBe('Browser: A & B\nPage: /help');
  });
});
