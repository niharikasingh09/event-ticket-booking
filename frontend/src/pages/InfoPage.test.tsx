import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { INFO_SLUGS } from '../lib/infoContent';
import { InfoPage } from './InfoPage';
import { NotFoundPage } from './NotFoundPage';

describe('InfoPage', () => {
  it.each(INFO_SLUGS)('renders the %s page with a title and sections', (slug) => {
    render(<MemoryRouter><InfoPage slug={slug} /></MemoryRouter>);

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThan(0);
  });

  it('covers the pages the footer links to', () => {
    expect([...INFO_SLUGS].sort()).toEqual(['about', 'contact', 'help', 'privacy', 'terms']);
  });
});

describe('NotFoundPage', () => {
  it('says the page is missing and offers a way home', () => {
    render(<MemoryRouter><NotFoundPage /></MemoryRouter>);

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });
});
