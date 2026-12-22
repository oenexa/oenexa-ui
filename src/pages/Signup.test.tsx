import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { Signup } from './Signup';

describe('Institutional Signup Page Suite', () => {
  it('renders heading, account type tabs, and form elements', () => {
    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Create your account/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Individual Trader/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Corporate \/ Entity/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('name@domain.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('At least 8 characters')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Re-enter your password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Create account/i })).toBeInTheDocument();
  });

  it('Given an individual signup, When it loads, Then account type and backup choices are clear', () => {
    // Given
    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    // When
    const individual = screen.getByRole('button', { name: /Individual Trader/i });
    const corporate = screen.getByRole('button', { name: /Corporate \/ Entity/i });
    const backup = screen.queryByRole('checkbox', { name: /Download an encrypted key backup/i });
    const email = screen.getByLabelText(/Email address/i);

    // Then
    expect(individual).toHaveAttribute('aria-pressed', 'true');
    expect(corporate).toHaveAttribute('aria-pressed', 'false');
    expect(backup).not.toBeInTheDocument();
    expect(email).toHaveAttribute('autocomplete', 'email');
  });

  it('switches between Individual and Corporate / Entity account types', () => {
    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    const corporateBtn = screen.getByRole('button', { name: /Corporate \/ Entity/i });
    fireEvent.click(corporateBtn);

    expect(screen.getByPlaceholderText('e.g. Apex Alpha Capital LLC')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('e.g. 5493001KJTIIGC8Y1R12')).toBeInTheDocument();
  });

  it('computes password strength dynamically on input', () => {
    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    const passwordInput = screen.getByPlaceholderText('At least 8 characters');

    // Weak
    fireEvent.change(passwordInput, { target: { value: 'short' } });
    expect(screen.getByText('Weak')).toBeInTheDocument();

    // Good
    fireEvent.change(passwordInput, { target: { value: 'GoodPass1' } });
    expect(screen.getByText('Good')).toBeInTheDocument();

    // Institutional Strong
    fireEvent.change(passwordInput, { target: { value: 'Institutional#2026_Secure' } });
    expect(screen.getByText('Institutional Strong')).toBeInTheDocument();
  });

  it('toggles optional referral / partner code input', () => {
    render(
      <MemoryRouter>
        <Signup />
      </MemoryRouter>
    );

    const refToggle = screen.getByText(/\+ Add Referral or Institutional Partner Code/i);
    fireEvent.click(refToggle);

    expect(screen.getByPlaceholderText('e.g. INSTITUTIONAL_VIP')).toBeInTheDocument();
  });
});
