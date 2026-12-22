import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SignupSecurityFields } from './SignupSecurityFields';

describe('Signup security fields', () => {
  it('Given quantum signup is available, When security fields render, Then backup is optional and passwords are accessible', () => {
    // Given
    render(
      <SignupSecurityFields
        password=""
        confirmPassword=""
        showPassword={false}
        pqIdentity={null}
        keygenLoading={false}
        showQuantumIdentity
        downloadKeyBackup={false}
        onPasswordChange={() => {}}
        onConfirmPasswordChange={() => {}}
        onToggleShowPassword={() => {}}
        onRegenerateIdentity={() => {}}
        onToggleDownloadBackup={() => {}}
      />
    );

    // When
    const backup = screen.getByRole('checkbox', { name: /Download an encrypted key backup after signup/i });
    const password = screen.getByLabelText(/Account password/i);

    // Then
    expect(backup).not.toBeChecked();
    expect(password).toHaveAttribute('autocomplete', 'new-password');
    expect(screen.getByLabelText(/Confirm Password/i)).toHaveAttribute('autocomplete', 'new-password');
  });

  it('Given mismatched password entries, When confirmation renders, Then it is announced as invalid', () => {
    // Given
    render(
      <SignupSecurityFields
        password="StrongPassword1!"
        confirmPassword="different"
        showPassword={false}
        pqIdentity={null}
        keygenLoading={false}
        showQuantumIdentity={false}
        downloadKeyBackup={false}
        onPasswordChange={() => {}}
        onConfirmPasswordChange={() => {}}
        onToggleShowPassword={() => {}}
        onRegenerateIdentity={() => {}}
        onToggleDownloadBackup={() => {}}
      />
    );

    // When
    const confirmation = screen.getByLabelText(/Confirm Password/i);

    // Then
    expect(confirmation).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Passwords do not match yet.')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: /Download an encrypted key backup/i })).not.toBeInTheDocument();
  });
});
