import { isExtensionEventType, SUPPORTED_API_VERSIONS } from './contract.js';
import { validateLanguageAdapterExtras, validatePluginPackContributions } from './contributions.js';
import type {
  AdminModuleExtensionSpec,
  ExtensionHookSpec,
  ExtensionPageSpec,
  FeatureFlagExtensionSpec,
  LanguageAdapterSpec,
  LinearPadPluginPack,
  PanelExtensionSpec,
  ProblemAnimationExtensionSpec,
  ProblemVariantSpec,
  SettingsTabExtensionSpec,
  ValidationResult,
} from './types.js';

const PACK_ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const ID = /^[a-z][a-z0-9]*(?:-+[a-z0-9]+)*$/;
const FLAG_KEY = /^[a-z][a-z0-9_]*$/;
const LANGUAGE_ID = /^[a-z][a-z0-9+#-]*$/;
const PAGE_PATH = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/;
const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

const CANVAS_MODES = ['play', 'learn', 'visualize'];
const PANEL_CATEGORIES = [
  'Visualize',
  'Practice',
  'Progress',
  'Reference',
  'Code',
  'Workspace',
  'Problem',
  'Effects',
  'Other',
];
const PANEL_TIERS = ['narrow', 'standard', 'wide', 'board'];
const ADMIN_GROUPS = ['Content', 'Operations', 'Customers', 'Insights', 'Settings', 'Platform'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const JUDGE_LANGUAGES = new Set(['go', 'golang', 'python', 'python3', 'py', 'java']);

function object(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validId(id: unknown, pattern = ID): id is string {
  return typeof id === 'string' && id.length <= 200 && pattern.test(id);
}

function result(errors: string[]): ValidationResult {
  return { ok: errors.length === 0, errors };
}

export function validateProblemAnimation(spec: ProblemAnimationExtensionSpec): ValidationResult {
  if (!object(spec) || !object(spec.meta)) return result(['problem animation requires meta']);
  const { meta } = spec;
  const label = `problem animation "${meta.id}"`;
  const errors: string[] = [];
  if (!validId(meta.id)) errors.push(`${label} requires a lowercase kebab-case ID`);
  if (!nonempty(meta.title) || !nonempty(meta.summary))
    errors.push(`${label} requires title and summary`);
  if (!DIFFICULTIES.includes(meta.difficulty)) errors.push(`${label} has an invalid difficulty`);
  if (!Array.isArray(meta.tags) || !meta.tags.every(nonempty))
    errors.push(`${label} requires a tags array`);
  if (typeof spec.load !== 'function') errors.push(`${label} requires load()`);
  return result(errors);
}

export function validateProblemVariant(spec: ProblemVariantSpec): ValidationResult {
  if (!object(spec)) return result(['variant group must be an object']);
  const label = `variant group "${spec.problemId}"`;
  const errors: string[] = [];
  if (!validId(spec.problemId)) errors.push(`${label} requires a lowercase kebab-case problemId`);
  const animations = Array.isArray(spec.animations) ? spec.animations : [];
  if (!animations.length || !animations.every((id) => validId(id))) {
    errors.push(`${label} requires valid animation IDs`);
  }
  if (!animations.includes(spec.problemId))
    errors.push(`${label} must include its canonical animation`);
  if (new Set(animations).size !== animations.length)
    errors.push(`${label} repeats an animation ID`);
  if (spec.default !== undefined && !animations.includes(spec.default)) {
    errors.push(`${label} default must be one of its animations`);
  }
  if (
    spec.labels !== undefined &&
    (!object(spec.labels) ||
      Object.entries(spec.labels).some(
        ([id, label]) => !animations.includes(id) || !nonempty(label),
      ))
  ) {
    errors.push(`${label} labels must name animations in the group and contain text`);
  }
  return result(errors);
}

export function validatePanelExtension(spec: PanelExtensionSpec): ValidationResult {
  if (!object(spec)) return result(['panel must be an object']);
  const label = `panel "${spec.id}"`;
  const errors: string[] = [];
  if (!validId(spec.id) || !nonempty(spec.title))
    errors.push(`${label} requires a valid ID and title`);
  if (!PANEL_CATEGORIES.includes(spec.category)) errors.push(`${label} has an invalid category`);
  if (
    !Array.isArray(spec.modes) ||
    !spec.modes.length ||
    !spec.modes.every((mode) => CANVAS_MODES.includes(mode))
  ) {
    errors.push(`${label} requires valid canvas modes`);
  }
  if (!PANEL_TIERS.includes(spec.tier)) errors.push(`${label} has an invalid layout tier`);
  if (
    !object(spec.size) ||
    ![spec.size.w, spec.size.estH, spec.size.cap ?? 1].every(
      (value) => Number.isFinite(value) && value > 0,
    )
  ) {
    errors.push(`${label} requires positive finite dimensions`);
  }
  if (!spec.icon || typeof spec.loadBody !== 'function')
    errors.push(`${label} requires an icon and loadBody()`);
  if (spec.flag !== undefined && !validId(spec.flag, FLAG_KEY))
    errors.push(`${label} flag must be a lower_snake_case key`);
  return result(errors);
}

export function validateFeatureFlagExtension(spec: FeatureFlagExtensionSpec): ValidationResult {
  if (!object(spec)) return result(['feature flag must be an object']);
  const label = `feature flag "${spec.key}"`;
  const errors: string[] = [];
  if (!validId(spec.key, FLAG_KEY)) errors.push(`${label} must use a lower_snake_case key`);
  if (!nonempty(spec.label) || !nonempty(spec.description) || typeof spec.defaultOn !== 'boolean') {
    errors.push(`${label} requires a label, description, and boolean defaultOn`);
  }
  if (
    spec.buildAvailability !== undefined &&
    !['all', 'development'].includes(spec.buildAvailability)
  ) {
    errors.push(`${label} has invalid buildAvailability`);
  }
  if ('enforcement' in spec && spec.enforcement !== 'client') {
    errors.push(`${label} can only apply to the client`);
  }
  return result(errors);
}

export function validateSettingsTabExtension(spec: SettingsTabExtensionSpec): ValidationResult {
  if (!object(spec)) return result(['settings tab must be an object']);
  const label = `settings tab "${spec.id}"`;
  const errors: string[] = [];
  if (!validId(spec.id) || !nonempty(spec.label))
    errors.push(`${label} requires a valid ID and label`);
  if (spec.order !== undefined && !Number.isFinite(spec.order))
    errors.push(`${label} order must be finite`);
  if (spec.flag !== undefined && !validId(spec.flag, FLAG_KEY))
    errors.push(`${label} flag must be a lower_snake_case key`);
  if (typeof spec.load !== 'function') errors.push(`${label} requires load()`);
  return result(errors);
}

export function validateAdminModuleExtension(spec: AdminModuleExtensionSpec): ValidationResult {
  if (!object(spec)) return result(['admin module must be an object']);
  const label = `admin module "${spec.id}"`;
  const errors: string[] = [];
  if (!validId(spec.id) || !validId(spec.path))
    errors.push(`${label} requires a valid ID and single-segment path`);
  if (![spec.title, spec.eyebrow, spec.description, spec.accent].every(nonempty)) {
    errors.push(`${label} requires a title, eyebrow, description, and accent`);
  }
  if (!ADMIN_GROUPS.includes(spec.group)) errors.push(`${label} has an invalid group`);
  if (!Array.isArray(spec.capabilities) || !spec.capabilities.every(nonempty)) {
    errors.push(`${label} requires a capabilities array`);
  }
  if (!spec.icon || typeof spec.load !== 'function')
    errors.push(`${label} requires an icon and load()`);
  return result(errors);
}

export function validateLanguageAdapter(spec: LanguageAdapterSpec): ValidationResult {
  if (!object(spec)) return result(['language adapter must be an object']);
  const label = `language "${spec.id}"`;
  const aliases = spec.aliases ?? [];
  const errors: string[] = [];
  if (
    !validId(spec.id, LANGUAGE_ID) ||
    !Array.isArray(aliases) ||
    !aliases.every((alias) => validId(alias, LANGUAGE_ID))
  ) {
    errors.push(`${label} requires valid lowercase ID and aliases`);
  }
  if (Array.isArray(aliases) && [spec.id, ...aliases].some((id) => JUDGE_LANGUAGES.has(id))) {
    errors.push(`${label} cannot override a language reserved for the attested production judge`);
  }
  if (!nonempty(spec.label) || !/^\.[a-z0-9]+$/.test(spec.fileExtension)) {
    errors.push(`${label} requires a label and file extension`);
  }
  validateLanguageAdapterExtras(spec, errors);
  return result(errors);
}

export function validateExtensionPage(spec: ExtensionPageSpec): ValidationResult {
  if (!object(spec)) return result(['extension page must be an object']);
  const label = `extension page "${spec.id}"`;
  const errors: string[] = [];
  if (!validId(spec.id) || !nonempty(spec.title))
    errors.push(`${label} requires a valid ID and title`);
  if (typeof spec.path !== 'string' || spec.path.length > 200 || !PAGE_PATH.test(spec.path)) {
    errors.push(`${label} requires a lowercase path such as "acme" or "acme/stats"`);
  }
  if (spec.access !== undefined && !['public', 'signed-in'].includes(spec.access))
    errors.push(`${label} has invalid access`);
  if (spec.flag !== undefined && !validId(spec.flag, FLAG_KEY))
    errors.push(`${label} flag must be a lower_snake_case key`);
  if (typeof spec.load !== 'function') errors.push(`${label} requires load()`);
  return result(errors);
}

export function validateExtensionHook(spec: ExtensionHookSpec): ValidationResult {
  if (!object(spec)) return result(['extension hook must be an object']);
  const label = `extension hook "${spec.id}"`;
  const errors: string[] = [];
  if (!validId(spec.id)) errors.push(`${label} requires a lowercase kebab-case ID`);
  if (spec.flag !== undefined && !validId(spec.flag, FLAG_KEY))
    errors.push(`${label} flag must be a lower_snake_case key`);
  if (!object(spec.on) || Object.keys(spec.on).length === 0) {
    errors.push(`${label} must handle at least one event`);
  } else {
    for (const [type, handler] of Object.entries(spec.on)) {
      if (!isExtensionEventType(type)) errors.push(`${label} handles unknown event "${type}"`);
      else if (typeof handler !== 'function')
        errors.push(`${label} handler for "${type}" must be a function`);
    }
  }
  return result(errors);
}

function validateList<T>(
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

const BACKEND_MODULE = /^[a-z][a-z0-9]*(?:[-_][a-z0-9]+)*$/;

function validateModuleFields(pack: LinearPadPluginPack, errors: string[]) {
  const label = `plugin pack "${pack.id}"`;
  if (
    pack.category !== undefined &&
    (typeof pack.category !== 'string' || !pack.category.trim() || pack.category.length > 40)
  ) {
    errors.push(`${label} category must be 1-40 characters`);
  }
  if (pack.requires !== undefined) {
    if (!Array.isArray(pack.requires)) {
      errors.push(`${label} requires must be an array of pack IDs`);
    } else {
      const seen = new Set<string>();
      for (const id of pack.requires as unknown[]) {
        if (!validId(id, PACK_ID)) errors.push(`${label} requires invalid pack ID "${String(id)}"`);
        else if (id === pack.id) errors.push(`${label} cannot require itself`);
        else if (seen.has(id)) errors.push(`${label} requires "${id}" more than once`);
        else seen.add(id);
      }
    }
  }
  if (pack.flag !== undefined) {
    const declared = Array.isArray(pack.featureFlags)
      ? pack.featureFlags.some((entry) => entry?.key === pack.flag)
      : false;
    if (!declared)
      errors.push(`${label} flag "${String(pack.flag)}" must be one of its featureFlags`);
  }
  if (
    pack.backendModule !== undefined &&
    (typeof pack.backendModule !== 'string' || !BACKEND_MODULE.test(pack.backendModule))
  ) {
    errors.push(
      `${label} backendModule "${String(pack.backendModule)}" must be lowercase letters, digits, - or _`,
    );
  }
}

export function validatePluginPack(pack: LinearPadPluginPack): ValidationResult {
  if (!object(pack)) return result(['plugin pack must be an object']);
  const errors: string[] = [];
  if (!validId(pack.id, PACK_ID))
    errors.push(`plugin pack ID "${pack.id}" must be lowercase kebab-case`);
  if (!SUPPORTED_API_VERSIONS.includes(pack.apiVersion)) {
    errors.push(
      `plugin pack "${pack.id}" targets apiVersion ${String(pack.apiVersion)}, but this Linear Pad supports ${SUPPORTED_API_VERSIONS.join(', ')}`,
    );
  }
  if (typeof pack.version !== 'string' || !SEMVER.test(pack.version)) {
    errors.push(`plugin pack "${pack.id}" must use a semantic version`);
  }
  if (
    pack.trackSection !== undefined &&
    (typeof pack.trackSection !== 'string' ||
      !pack.trackSection.trim() ||
      pack.trackSection.length > 40)
  ) {
    errors.push(`plugin pack "${pack.id}" trackSection must be 1-40 characters`);
  }
  validateModuleFields(pack, errors);

  const idPrefix = `ext-${pack.id}-`;
  function requireNamespace(ids: readonly string[], prefix = idPrefix) {
    for (const id of ids) {
      if (!id.startsWith(prefix)) errors.push(`"${id}" must start with "${prefix}"`);
    }
  }
  if (validateList(pack.problems, 'problems', validateProblemAnimation, errors)) {
    requireNamespace(pack.problems.map((entry) => entry.meta.id));
  }
  if (validateList(pack.variants, 'variants', validateProblemVariant, errors)) {
    requireNamespace(pack.variants.map((entry) => entry.problemId));
  }
  if (validateList(pack.panels, 'panels', validatePanelExtension, errors)) {
    requireNamespace(pack.panels.map((entry) => entry.id));
  }
  if (validateList(pack.settingsTabs, 'settingsTabs', validateSettingsTabExtension, errors)) {
    requireNamespace(pack.settingsTabs.map((entry) => entry.id));
  }
  if (validateList(pack.adminModules, 'adminModules', validateAdminModuleExtension, errors)) {
    requireNamespace(pack.adminModules.flatMap((entry) => [entry.id, entry.path]));
  }
  if (validateList(pack.featureFlags, 'featureFlags', validateFeatureFlagExtension, errors)) {
    requireNamespace(
      pack.featureFlags.map((entry) => entry.key),
      `ext_${String(pack.id).replace(/-/g, '_')}_`,
    );
  }
  validateList(pack.languages, 'languages', validateLanguageAdapter, errors);
  if (validateList(pack.pages, 'pages', validateExtensionPage, errors)) {
    requireNamespace(pack.pages.map((entry) => entry.id));
    for (const page of pack.pages) {
      if (page.path !== pack.id && !page.path.startsWith(`${pack.id}/`))
        errors.push(`page path "${page.path}" must be "${pack.id}" or start with "${pack.id}/"`);
    }
  }
  if (validateList(pack.hooks, 'hooks', validateExtensionHook, errors)) {
    requireNamespace(pack.hooks.map((entry) => entry.id));
  }
  validatePluginPackContributions(pack, errors);
  return result(errors);
}
