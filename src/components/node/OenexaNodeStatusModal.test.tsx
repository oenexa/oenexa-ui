import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { OenexaNodeStatusModal } from './OenexaNodeStatusModal';

describe('OenexaNodeStatusModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when isOpen is false', () => {
    const { container } = render(
      <OenexaNodeStatusModal isOpen={false} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders node status and post-quantum details when isOpen is true', async () => {
    render(<OenexaNodeStatusModal isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText(/Oenexa Layer-1 Blockchain Daemon/i)).toBeInTheDocument();
    expect(screen.getByText(/NIST FIPS 204 ML-DSA-65/i)).toBeInTheDocument();
    expect(screen.getByText(/NIST FIPS 203 ML-KEM-768/i)).toBeInTheDocument();
    expect(screen.getByText(/Dual-Pool Privacy & Turnstile Verification/i)).toBeInTheDocument();
  });

  it('calls onClose when Close or ✕ button is clicked', () => {
    const closeSpy = vi.fn();
    render(<OenexaNodeStatusModal isOpen={true} onClose={closeSpy} />);

    const closeBtn = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(closeBtn);
    expect(closeSpy).toHaveBeenCalledTimes(1);

    const xBtn = screen.getByText('✕');
    fireEvent.click(xBtn);
    expect(closeSpy).toHaveBeenCalledTimes(2);
  });

  it('copies tip block hash to clipboard', async () => {
    const clipboardSpy = vi.fn();
    Object.assign(navigator, {
      clipboard: {
        writeText: clipboardSpy,
      },
    });

    render(<OenexaNodeStatusModal isOpen={true} onClose={vi.fn()} />);

    const copyBtn = screen.getByText(/Copy Hash/i);
    fireEvent.click(copyBtn);

    expect(clipboardSpy).toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.getByText('✓ Copied')).toBeInTheDocument();
    });
  });
});
