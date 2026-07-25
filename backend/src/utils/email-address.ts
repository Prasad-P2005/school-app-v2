import { z } from 'zod';

/**
 * A sender address split into its parts.
 * `name` is undefined for a bare `addr@host` value.
 */
export interface FromAddress {
  name?: string;
  address: string;
}

/** `Display Name <addr@host>` / `"Display Name" <addr@host>` / `<addr@host>`. */
const DISPLAY_NAME_FORM = /^(.*?)\s*<\s*([^<>\s]+)\s*>$/;

const bareEmail = z.string().email();

/**
 * Parses the two sender forms Resend's `from` field accepts — a bare
 * `addr@host` and the RFC 5322 `Display Name <addr@host>` — returning `null`
 * when the address part is not a valid email.
 *
 * This exists because validating `RESEND_FROM_EMAIL` as a bare email alone was
 * the wrong contract: Resend's own documentation uses the display-name form
 * (`Acme <onboarding@resend.dev>`), so the documented, working value was being
 * rejected at boot with a bare "Invalid email".
 */
export function parseFromAddress(value: string): FromAddress | null {
  const trimmed = value.trim();
  const match = DISPLAY_NAME_FORM.exec(trimmed);

  const address = match ? match[2] : trimmed;
  if (!bareEmail.safeParse(address).success) return null;

  // Strip surrounding quotes from `"Display Name" <addr@host>`.
  const name = match?.[1]?.trim().replace(/^"(.*)"$/, '$1').trim();
  return name ? { name, address } : { address };
}

/** True when `value` is a sender address Resend will accept. */
export function isValidFromAddress(value: string): boolean {
  return parseFromAddress(value) !== null;
}

/**
 * Builds a `from` header, applying `fallbackName` only when the configured
 * value does not already carry its own display name — so an operator who set
 * `RESEND_FROM_EMAIL="Springfield High <noreply@school.com>"` keeps their name
 * rather than having it silently overwritten.
 */
export function formatFromAddress(value: string, fallbackName?: string): string {
  const parsed = parseFromAddress(value);
  if (!parsed) return value;

  const name = parsed.name ?? fallbackName?.trim();
  if (!name) return parsed.address;

  // Quote names containing RFC 5322 specials so the header stays well-formed.
  const needsQuoting = /[(),.:;<>@[\]\\"]/.test(name);
  const safeName = needsQuoting ? `"${name.replace(/(["\\])/g, '\\$1')}"` : name;
  return `${safeName} <${parsed.address}>`;
}
