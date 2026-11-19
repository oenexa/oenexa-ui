import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { OenexaEcosystemBar } from './OenexaEcosystemBar';

describe('OenexaEcosystemBar', () => {
  it('renders null because ecosystem bar is completely decoupled from exchange UI', () => {
    const { container } = render(<OenexaEcosystemBar activeProduct="exchange" />);
    expect(container.firstChild).toBeNull();
  });
});
