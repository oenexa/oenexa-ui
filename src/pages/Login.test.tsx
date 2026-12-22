import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { Login } from './Login';

describe('Login Page Suite', () => {
  it('renders login heading, account creation link, and sign-in methods', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Welcome back/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Create an account/i })).toHaveAttribute('href', '/signup');
    expect(screen.getByRole('button', { name: /Email \/ mobile/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sub-account/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue/i })).toBeInTheDocument();
  });

  it('Given the sign-in form, When it loads, Then fields are accessible and device trust is opt-in', () => {
    // Given
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    // When
    const identifier = screen.getByLabelText(/Email, mobile, or username/i);
    const rememberDevice = screen.getByRole('checkbox', { name: /Remember this device/i });

    // Then
    expect(identifier).toHaveAttribute('autocomplete', 'username');
    expect(rememberDevice).not.toBeChecked();
  });

  it('switches between email/mobile and sub-account sign-in', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const subTab = screen.getByRole('button', { name: /Sub-account/i });
    fireEvent.click(subTab);

    expect(screen.getByPlaceholderText('sub_usr_99812')).toBeInTheDocument();
  });

  it('Given sign-in methods, When quantum key is selected, Then the encrypted key flow is shown', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    // Given
    const quantumKey = screen.getByRole('button', { name: /Quantum key/i });

    // When
    fireEvent.click(quantumKey);

    // Then
    expect(screen.getByText(/No encrypted Quantum Key cached/i)).toBeInTheDocument();
    expect(screen.getByText(/Import \.json Key/i)).toBeInTheDocument();
  });

  it('advances from identifier to password step on Continue click', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const input = screen.getByLabelText(/Email, mobile, or username/i);
    fireEvent.change(input, { target: { value: 'trader@oenexa.com' } });

    const nextBtn = screen.getByRole('button', { name: /Continue/i });
    fireEvent.click(nextBtn);

    expect(screen.getByText(/Signing in as trader@oenexa\.com/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
  });

  it('Given the password step, When visibility is toggled, Then the password can be reviewed', () => {
    // Given
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );
    fireEvent.change(screen.getByLabelText(/Email, mobile, or username/i), {
      target: { value: 'trader@oenexa.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Continue/i }));

    // When
    const password = screen.getByLabelText(/^Password$/i);
    fireEvent.click(screen.getByRole('button', { name: /Show password/i }));

    // Then
    expect(password).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /Hide password/i })).toBeInTheDocument();
  });
});
