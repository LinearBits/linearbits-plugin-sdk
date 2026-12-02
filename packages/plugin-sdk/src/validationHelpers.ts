import type { ValidationResult } from './types.js';

export const ID_PATTERN = /^[a-z][a-z0-9]*(?:-+[a-z0-9]+)*$/;
export const FLAG_KEY_PATTERN = /^[a-z][a-z0-9_]*$/;
const PAGE_PATH_PATTERN =
  /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isValidId(id: unknown, pattern: RegExp = ID_PATTERN): id is string {
  return typeof id === 'string' && id.length <= 200 && pattern.test(id);
}

export function isValidExtensionPath(path: unknown): path is string {
  return isValidId(path, PAGE_PATH_PATTERN);
}

export function validateOptionalFlag(flag: unknown, label: string, errors: string[]): void {
  if (flag !== undefined && !isValidId(flag, FLAG_KEY_PATTERN)) {
    errors.push(`${label} flag must be a lower_snake_case key`);
  }
}

export function validateContributionAccess(
  { access, flag }: { access?: unknown; flag?: unknown },
  label: string,
  errors: string[],
): void {
  if (access !== undefined && access !== 'public' && access !== 'signed-in') {
    errors.push(`${label} has invalid access`);
  }
  validateOptionalFlag(flag, label, errors);
}

export function toValidationResult(errors: string[]): ValidationResult {
  return { ok: errors.length === 0, errors };
}

export function validateEntryList<T>(
  entries: readonly T[] | undefined,
  name: string,
  validate: (entry: T) => ValidationResult,
  errors: string[],
): entries is readonly T[] {
  if (entries === undefined) return false;
  if (!Array.isArray(entries)) {
    errors.push(`${name} must be an array`);
    return false;
  }
  const start = errors.length;
  for (const entry of entries) errors.push(...validate(entry).errors);
  return start === errors.length;
}
