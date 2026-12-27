import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createEmptyProfile, QUESTION_IDS, type Profile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { QuestionsStep } from './QuestionsStep';

function setup(edit: (p: Profile) => void = () => {}) {
  const profile = createEmptyProfile();
  edit(profile);
  useSession.setState({ profile, status: 'ready' });
  const user = userEvent.setup();
  render(<QuestionsStep />);
  return { user, questions: () => useSession.getState().profile!.questions };
}

const allYes = (p: Profile) => QUESTION_IDS.forEach((q) => void (p.questions[q].answer = true));
const group = (name: RegExp) => screen.getByRole('group', { name });

describe('QuestionsStep', () => {
  afterEach(() => useSession.getState().reset());

  it('asks all twelve questions with Yes and No, and no follow-ups at first', () => {
    setup();
    expect(screen.getAllByRole('group')).toHaveLength(QUESTION_IDS.length);
    expect(screen.getAllByRole('radio', { name: 'Yes' })).toHaveLength(QUESTION_IDS.length);
    expect(screen.queryAllByRole('textbox')).toHaveLength(0);
  });

  it('limits every text input once all follow-ups are shown', () => {
    setup(allYes);
    const inputs = screen.getAllByRole('textbox');
    // 34 (shared), 35a, 35b details + date + status, 36, 37, 38a, 38b, 40a, 40b, 40c.
    expect(inputs).toHaveLength(12);
    for (const input of inputs) expect(input).toHaveAttribute('maxLength');
    expect(screen.getByRole('combobox', { name: /country/ })).toBeInTheDocument();
  });

  it('stores the answer and shows details only after Yes', async () => {
    const { user, questions } = setup();
    const q36 = group(/convicted of any crime/);
    await user.click(within(q36).getByRole('radio', { name: 'Yes' }));
    expect(questions().q36.answer).toBe(true);
    await user.type(screen.getByLabelText('If YES, give details'), 'Traffic violation, 2018');
    expect(questions().q36.details).toBe('Traffic violation, 2018');

    await user.click(within(q36).getByRole('radio', { name: 'No' }));
    expect(questions().q36).toMatchObject({ answer: false, details: 'Traffic violation, 2018' });
    expect(screen.queryByLabelText('If YES, give details')).not.toBeInTheDocument();
  });

  it('keeps one details field for item 34, stored on both a and b', async () => {
    const { user, questions } = setup();
    await user.click(within(group(/within the third degree/)).getByRole('radio', { name: 'No' }));
    await user.click(within(group(/within the fourth degree/)).getByRole('radio', { name: 'Yes' }));
    const details = screen.getAllByLabelText('If YES, give details');
    expect(details).toHaveLength(1);
    await user.type(details[0]!, 'Cousin, Municipal Mayor');
    expect(questions().q34a.details).toBe('Cousin, Municipal Mayor');
    expect(questions().q34b.details).toBe('Cousin, Municipal Mayor');
  });

  it('asks for the date filed and status of a criminal charge, in the version’s date order', async () => {
    const { user, questions } = setup((p) => {
      p.meta.pdsVersion = 'pds-2017';
      p.questions.q35b.answer = true;
    });
    await user.type(screen.getByLabelText('Date filed'), '01152020');
    await user.type(screen.getByLabelText('Status of case/s'), 'Dismissed');
    expect(questions().q35b).toMatchObject({ dateFiled: '2020-01-15', caseStatus: 'Dismissed' });
  });

  it('shows the missing follow-ups of answers already given', () => {
    setup((p) => {
      p.questions.q39.answer = true;
      p.questions.q40b.answer = true;
    });
    expect(screen.getByText('You answered Yes. Choose the country.')).toBeInTheDocument();
    expect(screen.getByText('You answered Yes. Give the ID number.')).toBeInTheDocument();
  });

  it('uses the item 40 wording of the selected version', () => {
    setup((p) => void (p.meta.pdsVersion = 'pds-2017'));
    expect(screen.getByText(/Solo Parents Welfare Act of 2000 \(RA 8972\)/)).toBeInTheDocument();
  });
});
