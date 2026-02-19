/** E.164-style: optional +, then 10-15 digits. */
const PHONE_REGEX = /^\+?[0-9]{10,15}$/;

export function isValidPhone(value: string): boolean {
  return PHONE_REGEX.test(value.trim());
}

export function normalizePhone(value: string): string {
  return value.trim().replace(/\s/g, "");
}
