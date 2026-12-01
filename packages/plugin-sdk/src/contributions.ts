import type {
  ExtensionCommandSpec,
  ExtensionNavItemSpec,
  ExtensionSearchProviderSpec,
  ExtensionShortcutSpec,
  ExtensionStudioActionSpec,
  LanguageAdapterSpec,
  LinearPadPluginPack,
  ValidationResult,
} from './types.js';

const ID = /^[a-z][a-z0-9]*(?:-+[a-z0-9]+)*$/;
const FLAG_KEY = /^[a-z][a-z0-9_]*$/;
const PAGE_PATH = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;
const SHORTCUT_CHORD =
  /^(?:(?:Mod|Ctrl|Alt|Shift|Meta)\+)+(?:[A-Za-z0-9]|F(?:[1-9]|1[0-2])|Enter|Escape|Space|Slash|Period|Comma|Backquote)$/i;
const NAV_SECTIONS = ['tools', 'practice', 'knowledge', 'sidebar'];
const STUDIO_SURFACES = ['problem', 'lesson'];
const LANG_FAMILIES = ['web', 'script', 'systems', 'jvm', 'other'];
const LANG_TONES = ['accent', 'good', 'team1', 'team2'];
const ACCESS_MODES = ['public', 'signed-in'];

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isNonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidId(id: unknown, pattern = ID): id is string {
  return typeof id === 'string' && id.length <= 200 && pattern.test(id);
}

function toResult(errors: string[]): ValidationResult {
  return { ok: errors.length === 0, errors };
}

export function defineExtensionNavItem(spec: ExtensionNavItemSpec): ExtensionNavItemSpec {
  return spec;
}

export function defineExtensionCommand(spec: ExtensionCommandSpec): ExtensionCommandSpec {
  return spec;
}

export function defineExtensionSearchProvider(
  spec: ExtensionSearchProviderSpec,
): ExtensionSearchProviderSpec {
  return spec;
}

export function defineExtensionStudioAction(
  spec: ExtensionStudioActionSpec,
): ExtensionStudioActionSpec {
  return spec;
}

export function defineExtensionShortcut(spec: ExtensionShortcutSpec): ExtensionShortcutSpec {
  return spec;
}

export function validateExtensionNavItem(spec: ExtensionNavItemSpec): ValidationResult {
  if (!isObject(spec)) return toResult(['nav item must be an object']);
  const label = `nav item "${spec.id}"`;
  const errors: string[] = [];
  if (!isValidId(spec.id) || !isNonEmpty(spec.label)) {
    errors.push(`${label} requires a valid ID and label`);
  }
  if (!spec.icon) errors.push(`${label} requires an icon`);
  if (typeof spec.path !== 'string' || spec.path.length > 200 || !PAGE_PATH.test(spec.path)) {
    errors.push(`${label} requires a lowercase path such as "acme" or "acme/stats"`);
  }
  if (spec.section !== undefined && !NAV_SECTIONS.includes(spec.section)) {
    errors.push(`${label} has invalid section`);
  }
  if (spec.order !== undefined && !Number.isFinite(spec.order)) {
    errors.push(`${label} order must be finite`);
  }
  if (spec.access !== undefined && !ACCESS_MODES.includes(spec.access)) {
    errors.push(`${label} has invalid access`);
  }
  if (spec.flag !== undefined && !isValidId(spec.flag, FLAG_KEY)) {
    errors.push(`${label} flag must be a lower_snake_case key`);
  }
  return toResult(errors);
}

export function validateExtensionCommand(spec: ExtensionCommandSpec): ValidationResult {
  if (!isObject(spec)) return toResult(['command must be an object']);
  const label = `command "${spec.id}"`;
  const errors: string[] = [];
  if (!isValidId(spec.id) || !isNonEmpty(spec.title)) {
    errors.push(`${label} requires a valid ID and title`);
  }
  const hasPath = spec.path !== undefined;
  const hasRun = spec.run !== undefined;
  if (!hasPath && !hasRun) {
    errors.push(`${label} requires either path or run()`);
  }
  if (hasPath && (typeof spec.path !== 'string' || spec.path.length > 200 || !PAGE_PATH.test(spec.path))) {
    errors.push(`${label} path must be a lowercase extension path such as "acme"`);
  }
  if (hasRun && typeof spec.run !== 'function') {
    errors.push(`${label} run must be a function`);
  }
  if (spec.keywords !== undefined && (!Array.isArray(spec.keywords) || !spec.keywords.every(isNonEmpty))) {
    errors.push(`${label} keywords must be non-empty strings`);
  }
  if (spec.access !== undefined && !ACCESS_MODES.includes(spec.access)) {
    errors.push(`${label} has invalid access`);
  }
  if (spec.flag !== undefined && !isValidId(spec.flag, FLAG_KEY)) {
    errors.push(`${label} flag must be a lower_snake_case key`);
  }
  return toResult(errors);
}

export function validateExtensionSearchProvider(
  spec: ExtensionSearchProviderSpec,
): ValidationResult {
  if (!isObject(spec)) return toResult(['search provider must be an object']);
  const label = `search provider "${spec.id}"`;
  const errors: string[] = [];
  if (!isValidId(spec.id) || !isNonEmpty(spec.label)) {
    errors.push(`${label} requires a valid ID and label`);
  }
  if (typeof spec.search !== 'function') {
    errors.push(`${label} requires search(query, host)`);
  }
  if (spec.access !== undefined && !ACCESS_MODES.includes(spec.access)) {
    errors.push(`${label} has invalid access`);
  }
  if (spec.flag !== undefined && !isValidId(spec.flag, FLAG_KEY)) {
    errors.push(`${label} flag must be a lower_snake_case key`);
  }
  return toResult(errors);
}

export function validateExtensionStudioAction(spec: ExtensionStudioActionSpec): ValidationResult {
  if (!isObject(spec)) return toResult(['studio action must be an object']);
  const label = `studio action "${spec.id}"`;
  const errors: string[] = [];
  if (!isValidId(spec.id) || !isNonEmpty(spec.label)) {
    errors.push(`${label} requires a valid ID and label`);
  }
  if (!spec.icon || typeof spec.load !== 'function') {
    errors.push(`${label} requires an icon and load()`);
  }
  if (
    !Array.isArray(spec.surfaces) ||
    !spec.surfaces.length ||
    !spec.surfaces.every((surface) => STUDIO_SURFACES.includes(surface))
  ) {
    errors.push(`${label} requires valid studio surfaces ("problem" or "lesson")`);
  }
  if (spec.order !== undefined && !Number.isFinite(spec.order)) {
    errors.push(`${label} order must be finite`);
  }
  if (spec.access !== undefined && !ACCESS_MODES.includes(spec.access)) {
    errors.push(`${label} has invalid access`);
  }
  if (spec.flag !== undefined && !isValidId(spec.flag, FLAG_KEY)) {
    errors.push(`${label} flag must be a lower_snake_case key`);
  }
  return toResult(errors);
}

export function validateExtensionShortcut(spec: ExtensionShortcutSpec): ValidationResult {
  if (!isObject(spec)) return toResult(['shortcut must be an object']);
  const label = `shortcut "${spec.id}"`;
  const errors: string[] = [];
  if (!isValidId(spec.id) || !isNonEmpty(spec.description)) {
    errors.push(`${label} requires a valid ID and description`);
  }
  if (typeof spec.keys !== 'string' || !SHORTCUT_CHORD.test(spec.keys)) {
    errors.push(`${label} requires a modifier chord such as "Alt+Shift+J"`);
  }
  const hasPath = spec.path !== undefined;
  const hasRun = spec.run !== undefined;
  if (!hasPath && !hasRun) {
    errors.push(`${label} requires either path or run()`);
  }
  if (hasPath && (typeof spec.path !== 'string' || spec.path.length > 200 || !PAGE_PATH.test(spec.path))) {
    errors.push(`${label} path must be a lowercase extension path such as "acme"`);
  }
  if (hasRun && typeof spec.run !== 'function') {
    errors.push(`${label} run must be a function`);
  }
  if (spec.access !== undefined && !ACCESS_MODES.includes(spec.access)) {
    errors.push(`${label} has invalid access`);
  }
  if (spec.flag !== undefined && !isValidId(spec.flag, FLAG_KEY)) {
    errors.push(`${label} flag must be a lower_snake_case key`);
  }
  return toResult(errors);
}

export function validateLanguageAdapterExtras(spec: LanguageAdapterSpec, errors: string[]): void {
  const label = `language "${spec.id}"`;
  if (spec.short !== undefined && (typeof spec.short !== 'string' || !spec.short.trim() || spec.short.length > 4)) {
    errors.push(`${label} short monogram must be 1-4 characters`);
  }
  if (spec.family !== undefined && !LANG_FAMILIES.includes(spec.family)) {
    errors.push(`${label} has invalid family`);
  }
  if (spec.tone !== undefined && !LANG_TONES.includes(spec.tone)) {
    errors.push(`${label} has invalid tone`);
  }
  if (spec.lineComment !== undefined && (!isNonEmpty(spec.lineComment) || spec.lineComment.length > 8)) {
    errors.push(`${label} lineComment must be 1-8 characters`);
  }
  if (spec.loadLanguageSupport !== undefined && typeof spec.loadLanguageSupport !== 'function') {
    errors.push(`${label} loadLanguageSupport must be a function`);
  }
  if (spec.executeScratch !== undefined && typeof spec.executeScratch !== 'function') {
    errors.push(`${label} executeScratch must be a function`);
  }
}

function checkList<T>(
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

export function validatePluginPackContributions(pack: LinearPadPluginPack, errors: string[]): void {
  const idPrefix = `ext-${pack.id}-`;
  const checkIds = (ids: readonly string[]) => {
    for (const id of ids) {
      if (!id.startsWith(idPrefix)) errors.push(`"${id}" must start with "${idPrefix}"`);
    }
  };
  const checkOwnedPaths = (kind: string, paths: readonly (string | undefined)[]) => {
    for (const path of paths) {
      if (path !== undefined && path !== pack.id && !path.startsWith(`${pack.id}/`)) {
        errors.push(`${kind} path "${path}" must be "${pack.id}" or start with "${pack.id}/"`);
      }
    }
  };

  if (pack.description !== undefined && (!isNonEmpty(pack.description) || pack.description.length > 280)) {
    errors.push(`plugin pack "${pack.id}" description must be 1-280 characters`);
  }
  if (checkList(pack.navItems, 'navItems', validateExtensionNavItem, errors)) {
    checkIds(pack.navItems.map((entry) => entry.id));
    checkOwnedPaths(
      'nav item',
      pack.navItems.map((entry) => entry.path),
    );
  }
  if (checkList(pack.commands, 'commands', validateExtensionCommand, errors)) {
    checkIds(pack.commands.map((entry) => entry.id));
    checkOwnedPaths(
      'command',
      pack.commands.map((entry) => entry.path),
    );
  }
  if (checkList(pack.searchProviders, 'searchProviders', validateExtensionSearchProvider, errors)) {
    checkIds(pack.searchProviders.map((entry) => entry.id));
  }
  if (checkList(pack.studioActions, 'studioActions', validateExtensionStudioAction, errors)) {
    checkIds(pack.studioActions.map((entry) => entry.id));
  }
  if (checkList(pack.shortcuts, 'shortcuts', validateExtensionShortcut, errors)) {
    checkIds(pack.shortcuts.map((entry) => entry.id));
    checkOwnedPaths(
      'shortcut',
      pack.shortcuts.map((entry) => entry.path),
    );
  }
}
