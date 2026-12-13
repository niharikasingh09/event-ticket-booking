import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeEvent } from '../test/fixtures';
import { BookDialog } from './BookDialog';

function setup(overrides = {}, props: Partial<React.ComponentProps<typeof BookDialog>> = {}) {
  const onConfirm = vi.fn();
  const onClose = vi.fn();
  render(
    <BookDialog
      event={makeEvent({ price: 20, seatsAvailable: 3, ...overrides })}
      submitting={false}
      error={null}
      onConfirm={onConfirm}
      onClose={onClose}
      {...props}
    />,
  );
  return { onConfirm, onClose };
}

describe('BookDialog', () => {
  it('starts at one ticket and shows the total', () => {
    setup();

    expect(screen.getByLabelText('Tickets')).toHaveValue(1);
    expect(screen.getByText('$20.00')).toBeInTheDocument();
  });

  it('updates the total as tickets are added', async () => {
    setup();

    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }));
    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }));

    expect(screen.getByLabelText('Tickets')).toHaveValue(3);
    expect(screen.getByTestId('total')).toHaveTextContent('$60.00');
  });

  it('cannot go above the seats available or below one', async () => {
    setup({ seatsAvailable: 2 });

    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }));
    expect(screen.getByRole('button', { name: 'Add a ticket' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Remove a ticket' }));
    expect(screen.getByRole('button', { name: 'Remove a ticket' })).toBeDisabled();
    expect(screen.getByLabelText('Tickets')).toHaveValue(1);
  });

  it('confirms with the chosen ticket count', async () => {
    const { onConfirm } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }));

    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(onConfirm).toHaveBeenCalledWith(2);
  });

  it('shows a server error and locks the form while submitting', () => {
    setup({}, { error: 'Only 1 seat(s) left, but 2 requested', submitting: true });

    expect(screen.getByRole('alert')).toHaveTextContent('Only 1 seat(s) left');
    expect(screen.getByRole('button', { name: /booking/i })).toBeDisabled();
  });

  it('closes on Cancel', async () => {
    const { onClose } = setup();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onClose).toHaveBeenCalled();
  });
});
