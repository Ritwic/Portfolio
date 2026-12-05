import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Experience } from '../../src/Experience';
import { Contact } from '../../src/Contact';
import { Work } from '../../src/Work';
import { profile, projects } from '../../src/data';
import { pageMetadata } from '../../src/routes';

describe('Portfolio content', () => {
  it('expands the latest role initially and toggles earlier roles', () => {
    render(<Experience />);
    const current = screen.getByRole('button', { name: /kaar technologies/i });
    const previous = screen.getByRole('button', { name: /ids infotech/i });
    expect(current).toHaveAttribute('aria-expanded', 'true');
    expect(previous).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(previous);
    expect(previous).toHaveAttribute('aria-expanded', 'true');
    expect(current).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(previous);
    expect(previous).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', profile.resume);
  });

  it('links each project to its case study', () => {
    render(
      <MemoryRouter>
        <Work />
      </MemoryRouter>,
    );
    for (const project of projects) {
      expect(screen.getByRole('link', { name: project.title })).toHaveAttribute(
        'href',
        '/work/' + project.slug,
      );
    }
    expect(pageMetadata('/work/unknown').path).toBe('/404');
  });

  it('copies the verified address and announces success', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<Contact />);
    fireEvent.click(screen.getByRole('button', { name: /copy email/i }));
    expect(await screen.findByText('Email copied.')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(profile.email);
  });
});
