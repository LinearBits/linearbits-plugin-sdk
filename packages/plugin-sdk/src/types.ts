import type { CanvasMode, ProblemPlugin } from '@linearbits/runtime/core/types';
import type { ComponentType } from 'react';
import type { LucideIcon } from 'lucide-react';

export type PluginDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface ProblemVariantSpec {
  problemId: string;
  animations: readonly string[];
  default?: string;
  labels?: Readonly<Record<string, string>>;
}

export interface ProblemAnimationExtensionSpec {
  meta: {
    id: string;
    title: string;
    difficulty: PluginDifficulty;
    tags: readonly string[];
    summary: string;
    timeComplexity?: string;
    spaceComplexity?: string;
  };
  load: () => Promise<ProblemPlugin<any, any>>;
  study?: {
    doodles?: boolean;
    /** Other problem IDs owned by this pack, in teaching order. */
    similar?: readonly string[];
    brief?: {
      statement: string;
      example: { stdin: string; stdout: string };
    };
  };
}

export type PanelCategory =
  | 'Visualize'
  | 'Practice'
  | 'Progress'
  | 'Reference'
  | 'Code'
  | 'Workspace'
  | 'Problem'
  | 'Effects'
  | 'Other';

export type PanelExtensionNodeTier = 'narrow' | 'standard' | 'wide' | 'board';

export interface PanelExtensionChrome {
  hideTargetHandle?: boolean;
  hideSourceHandle?: boolean;
  panelMinClass?: string;
  bodyMinClass?: string;
  codeLike?: boolean;
  bodyFlex?: boolean;
  contentSized?: boolean;
}

export type ExtensionComponentLoader = () => Promise<{ default: ComponentType }>;

export interface PanelExtensionSpec {
  id: string;
  title: string;
  category: PanelCategory;
  modes: readonly CanvasMode[];
  icon: LucideIcon;
  size: { w: number; estH: number; cap?: number };
  tier: PanelExtensionNodeTier;
  accent?: string;
  optional?: boolean;
  builtin?: boolean;
  sidebarOnly?: boolean;
  modeFlags?: Partial<Record<CanvasMode, 'builtin' | 'optional'>>;
  chrome?: PanelExtensionChrome;
  /** Optional extension feature flag key; when set, hides the panel while the flag is off. */
  flag?: string;
  loadBody: ExtensionComponentLoader;
}

export interface FeatureFlagExtensionSpec {
  key: string;
  label: string;
  description: string;
  defaultOn: boolean;
  group?:
    'core' | 'learning' | 'interviews' | 'jobs' | 'commerce' | 'platform' | 'labs' | 'external';
  buildAvailability?: 'all' | 'development';
}

export interface SettingsTabExtensionSpec {
  id: string;
  label: string;
  order?: number;
  /** Optional extension feature flag key; when set, hides the tab while the flag is off. */
  flag?: string;
  load: ExtensionComponentLoader;
}

export interface AdminModuleExtensionSpec {
  id: string;
  title: string;
  eyebrow: string;
  description: string;
  capabilities: readonly string[];
  group: 'Content' | 'Operations' | 'Customers' | 'Insights' | 'Settings' | 'Platform';
  path: string;
  icon: LucideIcon;
  accent: string;
  load: ExtensionComponentLoader;
}

export type ExtensionLanguageFamily = 'web' | 'script' | 'systems' | 'jvm' | 'other';

export type ExtensionLanguageTone = 'accent' | 'good' | 'team1' | 'team2';

export interface ExtensionScratchRunRequest {
  readonly code: string;
  readonly stdin?: string;
  readonly timeoutMs?: number;
}

export interface ExtensionScratchRunResult {
  readonly ok: boolean;
  readonly stdout: string;
  readonly stderr: string;
  readonly exitCode: number | null;
  readonly timeMs: number;
  readonly error?: string;
}

export interface LanguageAdapterSpec {
  id: string;
  label: string;
  aliases?: readonly string[];
  fileExtension: string;
  /** Compact 1-4 character monogram shown in language selectors (e.g. `SQL`, `Lua`). */
  short?: string;
  /** One-line runtime or dialect hint shown beneath the language title. */
  subtitle?: string;
  /** Grouping lane in language pickers; defaults to `'other'`. */
  family?: ExtensionLanguageFamily;
  /** Visual accent token for language badges; defaults to `'accent'`. */
  tone?: ExtensionLanguageTone;
  /** Single-line comment prefix (e.g. `'//'`, `'#'`, `'--'`) used by editor & TypeAlong. */
  lineComment?: string;
  /** Default scratch template seeded when opening an empty buffer in this language. */
  starterTemplate?: string;
  /** Lazy CodeMirror 6 `LanguageSupport` or `Extension` loader for syntax highlighting. */
  loadLanguageSupport?: () => Promise<unknown>;
  /**
   * Optional sandboxed local/WASM execution handler for unverified scratch & lesson
   * snippets. Never used for Ed25519-attested server mastery or certification runs.
   */
  executeScratch?: (request: ExtensionScratchRunRequest) => Promise<ExtensionScratchRunResult>;
}

/** Who may open an extension page. Signed-out visitors see the sign-in wall on `signed-in` pages. */
export type ExtensionPageAccess = 'public' | 'signed-in';

/**
 * A full page served at `/ext/<path>`. The first path segment must be the
 * owning pack ID, so two extensions can never claim the same URL and no
 * extension can shadow a core route.
 */
export interface ExtensionPageSpec {
  id: string;
  path: string;
  title: string;
  access?: ExtensionPageAccess;
  /** Extension feature flag key; when set, the page is hidden while the flag is off. */
  flag?: string;
  load: ExtensionComponentLoader;
}

export type ExtensionNavSection = 'tools' | 'practice' | 'knowledge' | 'sidebar';

/**
 * A navigation entry contributed by an extension pack to the Tools menu,
 * Sidebar, or grouped navigation menus. `path` resolves under `/ext/<path>` and
 * must start with the owning pack ID.
 */
export interface ExtensionNavItemSpec {
  id: string;
  label: string;
  description?: string;
  icon: LucideIcon;
  path: string;
  section?: ExtensionNavSection;
  order?: number;
  badge?: string;
  access?: ExtensionPageAccess;
  flag?: string;
}

/**
 * An interactive command contributed to the `⌘K` Command Palette / Global Search.
 * Supply either `path` (in-app navigation under `/ext/<path>`) or `run(host)`.
 */
export interface ExtensionCommandSpec {
  id: string;
  title: string;
  subtitle?: string;
  keywords?: readonly string[];
  icon?: LucideIcon;
  shortcut?: string;
  access?: ExtensionPageAccess;
  flag?: string;
  path?: string;
  run?: (host: ExtensionHost) => void | Promise<void>;
}

export interface ExtensionSearchHit {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  /** Extension-relative path under `/ext/<path>`, starting with the owning pack ID. */
  path: string;
}

/**
 * Dynamic search provider queried by Global Search (`⌘K`). Errors or timeouts are
 * isolated to the owning pack and never block core search results.
 */
export interface ExtensionSearchProviderSpec {
  id: string;
  label: string;
  access?: ExtensionPageAccess;
  flag?: string;
  search: (
    query: string,
    host: ExtensionHost,
  ) => readonly ExtensionSearchHit[] | Promise<readonly ExtensionSearchHit[]>;
}

export type ExtensionStudioSurface = 'problem' | 'lesson';

/**
 * Contextual action chip rendered on the Problem or Lesson Book masthead.
 * Clicking opens the lazy component inside an error-isolated studio drawer
 * scoped with live `useExtensionContext()`.
 */
export interface ExtensionStudioActionSpec {
  id: string;
  label: string;
  title?: string;
  icon: LucideIcon;
  surfaces: readonly ExtensionStudioSurface[];
  order?: number;
  access?: ExtensionPageAccess;
  flag?: string;
  load: ExtensionComponentLoader;
}

/**
 * Global keyboard shortcut contributed by an extension pack, surfaced in the
 * Shortcuts Help overlay and ignored while typing inside editable fields.
 */
export interface ExtensionShortcutSpec {
  id: string;
  /** Chord specification such as `'Alt+Shift+J'` or `'Mod+Shift+Y'`. */
  keys: string;
  description: string;
  group?: string;
  access?: ExtensionPageAccess;
  flag?: string;
  path?: string;
  run?: (host: ExtensionHost) => void | Promise<void>;
}

/** Reactive read-only snapshot of the learner's active workspace context. */
export interface ExtensionWorkspaceContext {
  readonly route: string;
  readonly path: string;
  /** Current URL query string (e.g. `"?item=two-sum"`), or `""` when none. */
  readonly search?: string;
  readonly problemId: string | null;
  readonly lessonId: string | null;
  readonly courseId: string | null;
  readonly language: string;
  readonly theme: 'light' | 'dark';
  readonly canvasMode: CanvasMode | null;
}

/**
 * Events the host publishes to extensions. Payloads are deliberately small and
 * stable: adding a field is a minor change, removing or renaming one is a
 * breaking change that requires a new host API version.
 */
export interface ExtensionEventMap {
  /** The visible app page changed. `route` is the core route key, `path` the app-relative pathname. */
  'route.changed': { route: string; path: string };
  /** The viewer signed in or out. */
  'viewer.changed': { signedIn: boolean };
  /** A problem latched its first verified passing run for this learner. */
  'problem.solved': { problemId: string };
  /** A learning event (run, quiz, recall, review) was recorded for a catalog item. */
  'learning.recorded': {
    itemId: string;
    source: string;
    correct: boolean;
    scorePct: number | null;
  };
  /** A problem was opened in the Problem Studio or workspace. */
  'problem.opened': { problemId: string; courseId: string | null };
  /** A structured lesson was marked complete. */
  'lesson.completed': { lessonId: string; courseId: string | null };
  /** The active programming language selection changed. */
  'language.changed': { language: string };
  /** The active UI color theme changed. */
  'theme.changed': { theme: 'light' | 'dark' };
  /** A local scratch or hosted code run completed. */
  'run.completed': {
    problemId: string | null;
    language: string;
    ok: boolean;
    verified: boolean;
  };
}

export type ExtensionEventType = keyof ExtensionEventMap;

export type ExtensionEventHandler<K extends ExtensionEventType> = (
  payload: Readonly<ExtensionEventMap[K]>,
  host: ExtensionHost,
) => void | Promise<void>;

/**
 * Background behavior with no UI. Handlers run after the core work that
 * produced the event has finished, are isolated from each other, and can never
 * break or delay the core flow that emitted the event.
 */
export interface ExtensionHookSpec {
  id: string;
  /** Optional extension feature flag key; when set, skips event handlers while the flag is off. */
  flag?: string;
  on: { readonly [K in ExtensionEventType]?: ExtensionEventHandler<K> };
}

export interface ExtensionViewer {
  signedIn: boolean;
  displayName: string | null;
  /** True for operators who can open the admin console. */
  staff: boolean;
}

/** JSON values persisted in this browser, namespaced to one extension. */
export interface ExtensionStorage {
  get<T = unknown>(key: string): T | null;
  set(key: string, value: unknown): void;
  remove(key: string): void;
}

/**
 * JSON values saved on the viewer's account, namespaced to one extension, so
 * they follow the member across devices. Requires a signed-in member: while
 * `available` is false every call rejects. Keys are 1-128 characters of
 * `A-Z a-z 0-9 . _ : -`; a value is at most 32 KiB of JSON; an extension keeps
 * at most 100 keys per account. Values are included in the member's data export
 * and removed when the account is erased.
 */
export interface ExtensionAccountStorage {
  readonly available: boolean;
  /** Resolves `null` for a key that was never set. */
  get<T = unknown>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  remove(key: string): Promise<void>;
  /** The extension's keys on this account, sorted. */
  keys(): Promise<string[]>;
}

export type ExtensionNoticeTone = 'info' | 'success' | 'error';

/**
 * The stable surface an extension uses to talk to Linear Pad. Extensions
 * should reach the app only through this object (via `useExtensionHost()` in
 * components, or the `host` argument in hooks), never through core imports.
 */
export interface ExtensionHost {
  readonly apiVersion: number;
  /** The owning pack ID. */
  readonly extensionId: string;
  readonly viewer: ExtensionViewer;
  /** Navigate within the app, e.g. `/learn` or `/ext/acme`. Other origins are ignored. */
  navigate(path: string): void;
  notify(message: string, options?: { tone?: ExtensionNoticeTone }): void;
  /**
   * Reads an extension feature flag declared by any installed pack, or the
   * switch of a host core module such as `jobs` or `billing`.
   */
  isFlagEnabled(key: string): boolean;
  /**
   * Whether a module is installed and on: an installed pack ID or a host core
   * module ID (`jobs`, `billing`, …). A pack is on when its own switch and
   * every module it requires are on, so use this, not `isFlagEnabled`, for an
   * optional integration with another module. Unknown IDs read as off.
   * Hosts before plugin-sdk 0.12.0 do not provide it.
   */
  isModuleActive(id: string): boolean;
  on<K extends ExtensionEventType>(
    type: K,
    handler: (payload: Readonly<ExtensionEventMap[K]>) => void,
  ): () => void;
  /**
   * Calls the Pad API with the viewer's session. Only `/api/ext/...` paths
   * are allowed, which is where backend extension modules are mounted.
   */
  fetch(path: string, init?: RequestInit): Promise<Response>;
  readonly storage: ExtensionStorage;
  readonly accountStorage: ExtensionAccountStorage;
  /** Snapshot of the active route, open problem/lesson/course, editor language, and theme. */
  readonly context: ExtensionWorkspaceContext;
}

export interface LinearPadPluginPack {
  id: string;
  apiVersion: 1;
  version: string;
  displayName?: string;
  description?: string;
  /**
   * Sidebar section that lists this pack's course track, such as "Mathematics".
   * A label matching a built-in section joins it; any other label gets its own
   * section. Defaults to "Courses".
   */
  trackSection?: string;
  /**
   * Module group the `/ext` catalog and admin workbench list this pack under,
   * such as "Career" or "Operations". 1-40 characters; defaults to "General".
   */
  category?: string;
  /**
   * Modules this one needs: pack IDs, or IDs of modules built into the host
   * app (Linear Pad's `jobs`, `billing`, `learn`, …). Startup fails when one is
   * neither or the graph has a cycle, packs load after the packs they require,
   * and this module is off whenever a required module is off.
   */
  requires?: readonly string[];
  /**
   * Module switch: one of this pack's own `featureFlags` keys. While it is off,
   * the pages, nav items, commands, search providers, studio actions,
   * shortcuts, hooks, panels, and settings tabs of this pack (and of packs
   * requiring it) are hidden or idle. Admin modules stay reachable.
   */
  flag?: string;
  /**
   * Name of the paired Go module served at `/api/ext/<backendModule>/`, shown
   * in the catalog and admin workbench. Lowercase letters, digits, `-`, `_`.
   */
  backendModule?: string;
  problems?: readonly ProblemAnimationExtensionSpec[];
  variants?: readonly ProblemVariantSpec[];
  languages?: readonly LanguageAdapterSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions; keep `@linearbits/plugin-sdk` for course packs. */
  panels?: readonly PanelExtensionSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  featureFlags?: readonly FeatureFlagExtensionSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  settingsTabs?: readonly SettingsTabExtensionSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  adminModules?: readonly AdminModuleExtensionSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  pages?: readonly ExtensionPageSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  hooks?: readonly ExtensionHookSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  navItems?: readonly ExtensionNavItemSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  commands?: readonly ExtensionCommandSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  searchProviders?: readonly ExtensionSearchProviderSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  studioActions?: readonly ExtensionStudioActionSpec[];
  /** @deprecated Prefer `@linearbits/sdk` `defineModule` for platform UI extensions. */
  shortcuts?: readonly ExtensionShortcutSpec[];
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}
