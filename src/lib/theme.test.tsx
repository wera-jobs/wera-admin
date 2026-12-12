import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { stubApi } from '../test/fixtures';
import { renderAdmin } from '../test/render';
import { ThemeToggle } from './theme';

describe('theme', () => {
  it('starts light when nothing is saved, even on a dark device', () => {
    render(<ThemeToggle />);
    expect(screen.getByRole('button', { name: 'Switch to dark mode' })).toBeInTheDocument();
  });

  it('switches, remembers the choice, and colors the browser bar to match', async () => {
    const bar = document.createElement('meta');
    bar.name = 'theme-color';
    document.head.append(bar);
    localStorage.setItem('wera-theme', 'dark');
    document.documentElement.dataset.theme = 'dark';
    render(<ThemeToggle />);
    await userEvent.click(screen.getByRole('button', { name: 'Switch to light mode' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('wera-theme')).toBe('light');
    expect(bar.content).toBe('#F7F6F2');
    await userEvent.click(screen.getByRole('button', { name: 'Switch to dark mode' }));
    expect(bar.content).toBe('#0A0B0F');
    bar.remove();
  });

  it('sits in the top bar of the console, not in the sidebar', async () => {
    stubApi();
    renderAdmin('/');
    const toggles = await screen.findAllByRole('button', { name: /Switch to (light|dark) mode/ });
    expect(toggles).toHaveLength(1);
    const bar = toggles[0].closest('header');
    expect(bar).not.toBeNull();
    expect(bar!.closest('main, aside')).toBeNull(); // the console's top bar, not a page header or the sidebar
    expect(within(bar!).queryByRole('heading')).toBeNull();
  });
});
