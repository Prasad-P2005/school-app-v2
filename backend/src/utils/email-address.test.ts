import { describe, expect, it } from 'vitest';

import { formatFromAddress, isValidFromAddress, parseFromAddress } from './email-address.js';

describe('parseFromAddress', () => {
  it('parses a bare address, leaving the name unset', () => {
    expect(parseFromAddress('noreply@school.com')).toEqual({ address: 'noreply@school.com' });
  });

  it('splits the display-name form', () => {
    expect(parseFromAddress('School App <noreply@school.com>')).toEqual({
      name: 'School App',
      address: 'noreply@school.com',
    });
  });

  it('unwraps a quoted display name', () => {
    expect(parseFromAddress('"Springfield High" <noreply@school.com>')).toEqual({
      name: 'Springfield High',
      address: 'noreply@school.com',
    });
  });

  it('handles an angle-bracket address with no name', () => {
    expect(parseFromAddress('<noreply@school.com>')).toEqual({ address: 'noreply@school.com' });
  });

  it('trims surrounding whitespace', () => {
    expect(parseFromAddress('  noreply@school.com \n')).toEqual({ address: 'noreply@school.com' });
  });

  it('returns null when the address part is not a valid email', () => {
    expect(parseFromAddress('not-an-email')).toBeNull();
    expect(parseFromAddress('School App <not-an-email>')).toBeNull();
    expect(parseFromAddress('')).toBeNull();
  });
});

describe('isValidFromAddress', () => {
  it('agrees with parseFromAddress', () => {
    expect(isValidFromAddress('School App <noreply@school.com>')).toBe(true);
    expect(isValidFromAddress('nope')).toBe(false);
  });
});

describe('formatFromAddress', () => {
  it('applies the fallback name to a bare address', () => {
    expect(formatFromAddress('noreply@school.com', 'Student App')).toBe(
      'Student App <noreply@school.com>',
    );
  });

  it('keeps an operator-configured display name instead of overwriting it', () => {
    // Someone who took the trouble to set a name in RESEND_FROM_EMAIL means it.
    expect(formatFromAddress('Springfield High <noreply@school.com>', 'Student App')).toBe(
      'Springfield High <noreply@school.com>',
    );
  });

  it('returns the bare address when there is no name anywhere', () => {
    expect(formatFromAddress('noreply@school.com')).toBe('noreply@school.com');
  });

  it('quotes a name containing RFC 5322 specials', () => {
    expect(formatFromAddress('noreply@school.com', 'Springfield High, Inc.')).toBe(
      '"Springfield High, Inc." <noreply@school.com>',
    );
  });

  it('escapes quotes and backslashes inside a name', () => {
    expect(formatFromAddress('noreply@school.com', 'The "Best" School')).toBe(
      '"The \\"Best\\" School" <noreply@school.com>',
    );
  });

  it('passes an unparseable value through untouched rather than mangling it', () => {
    expect(formatFromAddress('not-an-email', 'Student App')).toBe('not-an-email');
  });
});
