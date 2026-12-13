import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Footer } from './Footer';

const renderFooter = () => render(<MemoryRouter><Footer /></MemoryRouter>);
const column = (name: string) => within(screen.getByRole('navigation', { name }));

describe('Footer', () => {
  it('groups links into labelled columns', () => {
    renderFooter();

    expect(column('Explore').getByRole('link', { name: 'Concerts' })).toHaveAttribute('href', '/events?category=concert');
    expect(column('Explore').getByRole('link', { name: 'All events' })).toHaveAttribute('href', '/events');
    expect(column('Cities').getByRole('link', { name: 'Mumbai' })).toHaveAttribute('href', '/events?city=Mumbai');
    expect(column('Company').getByRole('link', { name: 'About us' })).toHaveAttribute('href', '/about');
    expect(column('Help').getByRole('link', { name: 'Help centre' })).toHaveAttribute('href', '/help');
    expect(column('Help').getByRole('link', { name: 'Terms of use' })).toHaveAttribute('href', '/terms');
  });

  it('has a tagline, legal links and a copyright line for the current year', () => {
    renderFooter();

    expect(screen.getByText(/live events across india/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toHaveAttribute('href', '/privacy');
    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()} Ticketside`))).toBeInTheDocument();
  });
});
