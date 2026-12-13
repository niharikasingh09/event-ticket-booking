import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BackToTop } from './BackToTop';

const scrollTo = (y: number) => {
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    fireEvent.scroll(window);
  });
};

afterEach(() => scrollTo(0));

describe('BackToTop', () => {
  it('stays hidden near the top of the page', () => {
    render(<BackToTop />);

    expect(screen.queryByRole('button', { name: 'Back to top' })).not.toBeInTheDocument();
  });

  it('appears after scrolling down and scrolls smoothly to the top when pressed', async () => {
    const spy = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    render(<BackToTop />);

    scrollTo(900);
    await userEvent.click(await screen.findByRole('button', { name: 'Back to top' }));

    expect(spy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
    spy.mockRestore();
  });
});
