/**
 * Drivers sign in with whatever they remember: a phone number or an email.
 * Both are normalised so "+49 151 234-5678", "0049 151 2345678" and
 * "+49 (0)151 2345678" all match "+491512345678". A number without a country
 * code ("0151 …") is rejected as a format error, so the driver is told to add
 * it instead of getting "wrong phone or password".
 */
import { IdentifierKind, type IdentifierKindValue } from '../model/constants';

export type Identifier = { kind: IdentifierKindValue; value: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** E.164: a country code and up to 15 digits; 7 keeps out obvious typos. */
const PHONE = /^\+\d{7,15}$/;
/** The "(0)" some people write between the country code and the number. */
const TRUNK_ZERO = /\(0\)/g;
const PHONE_SEPARATORS = /[\s\-().]/g;
const INTERNATIONAL_PREFIX = /^00/;

export function parseIdentifier(input: string): Identifier | null {
  const trimmed = input.trim();
  if (trimmed.includes('@')) {
    return EMAIL.test(trimmed) ? { kind: IdentifierKind.email, value: trimmed.toLowerCase() } : null;
  }
  const digits = trimmed
    .replace(TRUNK_ZERO, '')
    .replace(PHONE_SEPARATORS, '')
    .replace(INTERNATIONAL_PREFIX, '+');
  return PHONE.test(digits) ? { kind: IdentifierKind.phone, value: digits } : null;
}
