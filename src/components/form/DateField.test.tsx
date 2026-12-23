import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { DateFormat } from '@/lib/dates';
import '@/i18n';
import { DateField } from './DateField';

function Harness({
  format = 'dd/mm/yyyy',
  initial = '',
  onBlur,
}: {
  format?: DateFormat;
  initial?: string;
  onBlur?: () => void;
}) {
  const [value, setValue] = useState(initial);
  return (
    <>
      <DateField
        label="Date of birth"
        invalidMessage="Not a real date."
        format={format}
        value={value}
        onChange={setValue}
        onBlur={onBlur}
      />
      <output>{value}</output>
    </>
  );
}

const text = () => screen.getByLabelText('Date of birth');
const pick = (iso: string) =>
  fireEvent.change(screen.getByTestId('date-picker'), { target: { value: iso } });

describe('DateField', () => {
  it('still takes a typed date', async () => {
    render(<Harness />);
    await userEvent.type(text(), '07031990');
    expect(text()).toHaveValue('07/03/1990');
    expect(screen.getByRole('status')).toHaveTextContent('1990-03-07');
  });

  it('fills the input from the calendar, in the version’s format', () => {
    const { unmount } = render(<Harness />);
    pick('1990-03-07');
    expect(text()).toHaveValue('07/03/1990');
    expect(screen.getByRole('status')).toHaveTextContent('1990-03-07');
    unmount();
    render(<Harness format="mm/dd/yyyy" />);
    pick('1990-03-07');
    expect(text()).toHaveValue('03/07/1990');
  });

  it('replaces an unfinished or invalid typed date, and clears its message', async () => {
    render(<Harness />);
    await userEvent.type(text(), '99/99');
    await userEvent.tab();
    expect(screen.getByText('Not a real date.')).toBeInTheDocument();
    pick('2001-12-25');
    expect(text()).toHaveValue('25/12/2001');
    expect(screen.queryByText('Not a real date.')).not.toBeInTheDocument();
  });

  it('clears the date when the calendar is cleared', () => {
    render(<Harness initial="1990-03-07" />);
    pick('');
    expect(text()).toHaveValue('');
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('marks the field as touched after a pick, so validation shows', () => {
    const onBlur = vi.fn();
    render(<Harness onBlur={onBlur} />);
    pick('1990-03-07');
    expect(onBlur).toHaveBeenCalledOnce();
  });

  it('opens the browser’s calendar from a button described by the field’s label', async () => {
    render(<Harness />);
    const showPicker = vi.fn();
    (screen.getByTestId('date-picker') as HTMLInputElement).showPicker = showPicker;
    const button = screen.getByRole('button', { name: 'Open calendar' });
    expect(button).toHaveAccessibleDescription('Date of birth');
    await userEvent.click(button);
    expect(showPicker).toHaveBeenCalledOnce();
  });

  it('focuses the date input where the browser has no showPicker', async () => {
    render(<Harness />);
    const input = screen.getByTestId('date-picker') as HTMLInputElement;
    input.showPicker = () => {
      throw new Error('not allowed');
    };
    await userEvent.click(screen.getByRole('button', { name: 'Open calendar' }));
    expect(input).toHaveFocus();
  });

  it('keeps the field’s label only on the text input, and stays out of the tab order', () => {
    render(<Harness />);
    expect(screen.getAllByLabelText(/Date of birth/)).toHaveLength(1);
    expect(screen.getByTestId('date-picker')).toHaveAttribute('tabindex', '-1');
    expect(screen.getAllByRole('textbox')).toHaveLength(1);
  });
});
