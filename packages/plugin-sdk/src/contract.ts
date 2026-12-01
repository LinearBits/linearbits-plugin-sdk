import type { ExtensionEventType } from './types.js';

/**
 * The host contract version this SDK describes. It changes only when an
 * existing field, event payload, or behavior is removed or altered. Additions
 * keep the same version.
 */
export const HOST_API_VERSION = 1;

/** Pack `apiVersion` values this host can load. */
export const SUPPORTED_API_VERSIONS: readonly number[] = Object.freeze([HOST_API_VERSION]);

export const EXTENSION_EVENT_TYPES: readonly ExtensionEventType[] = Object.freeze([
  'route.changed',
  'viewer.changed',
  'problem.solved',
  'learning.recorded',
  'problem.opened',
  'lesson.completed',
  'language.changed',
  'theme.changed',
  'run.completed',
]);

export function isExtensionEventType(value: unknown): value is ExtensionEventType {
  return typeof value === 'string' && (EXTENSION_EVENT_TYPES as readonly string[]).includes(value);
}
