import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { Login } from './Login';

describe('Login Page Suite', () => {
  it('renders login heading, sign up link, and tabs', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Log in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sign up/i })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('button', { name: /Email\/Mobile/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sub-account/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next/i })).toBeInTheDocument();
  });

  it('switches between Email/Mobile and Sub-account tabs', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const subTab = screen.getByRole('button', { name: /Sub-account/i });
    fireEvent.click(subTab);

    expect(screen.getByPlaceholderText('sub_usr_99812')).toBeInTheDocument();
  });

  it('toggles QR code scan mode', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const qrToggle = screen.getByTitle(/Log in with OENEXA Mobile App QR/i);
    fireEvent.click(qrToggle);

    expect(screen.getByText(/Scan with the/i)).toBeInTheDocument();
    expect(screen.getByText(/OENEXA App/i)).toBeInTheDocument();
  });

  it('advances from identifier to password step on Next click', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/e\.g\. trader@oenexa\.com/i);
    fireEvent.change(input, { target: { value: 'trader@oenexa.com' } });

    const nextBtn = screen.getByRole('button', { name: /Next/i });
    fireEvent.click(nextBtn);

    expect(screen.getByText(/Enter Password for trader@oenexa\.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('••••••••••••')).toBeInTheDocument();
  });
});
