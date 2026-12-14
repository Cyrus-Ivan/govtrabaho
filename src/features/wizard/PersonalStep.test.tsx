import { render, screen } from '@testing-library/react';
import { TEXT_MAX } from '@/model/constants';
import { createEmptyProfile } from '@/model/profile';
import { useSession } from '@/stores/session';
import '@/i18n';
import { PersonalStep } from './PersonalStep';

describe('PersonalStep', () => {
  it('limits every text input to the schema maximum, so autosave and saved files stay valid', () => {
    useSession.setState({ profile: createEmptyProfile(), status: 'ready' });
    render(<PersonalStep />);
    const inputs = screen.getAllByRole('textbox');
    expect(inputs.length).toBeGreaterThan(0);
    for (const input of inputs) expect(input).toHaveAttribute('maxLength', String(TEXT_MAX));
  });
});
