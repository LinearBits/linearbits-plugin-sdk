import { createElement, type ComponentType, type ReactNode } from 'react';
import { DEFAULT_EXTENSION_CONTEXT, ExtensionContextProvider } from './context.js';
import { HOST_API_VERSION } from './contract.js';
import { ExtensionHostProvider } from './host.js';
import { buildPluginRegistry } from './registry.js';
import type {
  ExtensionAccountStorage,
  ExtensionEventMap,
  ExtensionEventType,
  ExtensionHost,
  ExtensionNoticeTone,
  ExtensionViewer,
  ExtensionWorkspaceContext,
  LinearPadPluginPack,
} from './types.js';
import { validatePluginPack } from './validators.js';

export interface RecordedExtensionNotice {
  readonly message: string;
  readonly tone: ExtensionNoticeTone;
}

export interface RecordedExtensionFetch {
  readonly path: string;
  readonly init?: RequestInit;
}

export interface TestExtensionHostOptions {
  extensionId?: string;
  viewer?: Partial<ExtensionViewer>;
  context?: Partial<ExtensionWorkspaceContext>;
  flags?: Readonly<Record<string, boolean>>;
  /** Module IDs `host.isModuleActive` reports; any other ID reads as off. */
  activeModules?: Readonly<Record<string, boolean>>;
  initialStorage?: Readonly<Record<string, unknown>>;
  initialAccountStorage?: Readonly<Record<string, unknown>>;
  fetchHandler?: (path: string, init?: RequestInit) => Response | Promise<Response>;
}

export interface TestExtensionHostController {
  readonly host: ExtensionHost;
  readonly navigations: string[];
  readonly notices: RecordedExtensionNotice[];
  readonly fetches: RecordedExtensionFetch[];
  emit<K extends ExtensionEventType>(type: K, payload: ExtensionEventMap[K]): Promise<void>;
  setContext(patch: Partial<ExtensionWorkspaceContext>): ExtensionWorkspaceContext;
  setFlag(key: string, enabled: boolean): void;
  setModuleActive(id: string, active: boolean): void;
}

/**
 * Creates a self-contained in-memory `ExtensionHost` controller so contributors
 * can unit-test pages, panels, hooks, commands, and studio actions without
 * booting the full Linear Pad shell.
 */
export function createTestExtensionHost(
  options: TestExtensionHostOptions = {},
): TestExtensionHostController {
  const extensionId = options.extensionId ?? 'test-pack';
  const viewer: ExtensionViewer = Object.freeze({
    signedIn: options.viewer?.signedIn ?? true,
    displayName:
      options.viewer?.displayName !== undefined
        ? options.viewer.displayName
        : (options.viewer?.signedIn ?? true)
          ? 'Test Learner'
          : null,
    staff: options.viewer?.staff ?? false,
  });
  let currentContext: ExtensionWorkspaceContext = Object.freeze({
    ...DEFAULT_EXTENSION_CONTEXT,
    ...options.context,
  });
  const flags = new Map<string, boolean>(Object.entries(options.flags ?? {}));
  const activeModules = new Map<string, boolean>(Object.entries(options.activeModules ?? {}));
  const localStore = new Map<string, string>(
    Object.entries(options.initialStorage ?? {}).map(([k, v]) => [k, JSON.stringify(v)]),
  );
  const accountStore = new Map<string, string>(
    Object.entries(options.initialAccountStorage ?? {}).map(([k, v]) => [k, JSON.stringify(v)]),
  );
  const listeners = new Map<ExtensionEventType, Set<(payload: any) => void>>();

  const navigations: string[] = [];
  const notices: RecordedExtensionNotice[] = [];
  const fetches: RecordedExtensionFetch[] = [];

  const accountStorage: ExtensionAccountStorage = Object.freeze({
    get available() {
      return viewer.signedIn;
    },
    async get<T = unknown>(key: string): Promise<T | null> {
      if (!viewer.signedIn) throw new Error('host.accountStorage needs a signed-in member');
      const raw = accountStore.get(key);
      return raw === undefined ? null : (JSON.parse(raw) as T);
    },
    async set(key: string, value: unknown): Promise<void> {
      if (!viewer.signedIn) throw new Error('host.accountStorage needs a signed-in member');
      if (value === undefined) throw new Error('host.accountStorage.set needs a JSON value');
      accountStore.set(key, JSON.stringify(value));
    },
    async remove(key: string): Promise<void> {
      if (!viewer.signedIn) throw new Error('host.accountStorage needs a signed-in member');
      accountStore.delete(key);
    },
    async keys(): Promise<string[]> {
      if (!viewer.signedIn) throw new Error('host.accountStorage needs a signed-in member');
      return [...accountStore.keys()].sort();
    },
  });

  const host: ExtensionHost = Object.freeze({
    apiVersion: HOST_API_VERSION,
    extensionId,
    viewer,
    get context() {
      return currentContext;
    },
    navigate(path: string) {
      if (path.startsWith('/') && !path.startsWith('//')) {
        navigations.push(path);
      }
    },
    notify(message: string, opts?: { tone?: ExtensionNoticeTone }) {
      notices.push({ message, tone: opts?.tone ?? 'info' });
    },
    isFlagEnabled(key: string) {
      return flags.get(key) ?? false;
    },
    isModuleActive(id: string) {
      return activeModules.get(id) ?? false;
    },
    on<K extends ExtensionEventType>(
      type: K,
      handler: (payload: Readonly<ExtensionEventMap[K]>) => void,
    ) {
      const bucket = listeners.get(type) ?? new Set();
      bucket.add(handler);
      listeners.set(type, bucket);
      return () => {
        bucket.delete(handler);
      };
    },
    async fetch(path: string, init?: RequestInit): Promise<Response> {
      if (!path.startsWith('/api/ext/') || path.includes('..') || /%2e|%2f|%5c/i.test(path)) {
        throw new Error(`host.fetch only reaches /api/ext/… paths, got "${path}"`);
      }
      fetches.push(init === undefined ? { path } : { path, init });
      if (options.fetchHandler) {
        return options.fetchHandler(path, init);
      }
      return new Response('{}', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    },
    storage: Object.freeze({
      get<T = unknown>(key: string): T | null {
        const raw = localStore.get(key);
        return raw === undefined ? null : (JSON.parse(raw) as T);
      },
      set(key: string, value: unknown) {
        localStore.set(key, JSON.stringify(value));
      },
      remove(key: string) {
        localStore.delete(key);
      },
    }),
    accountStorage,
  });

  return {
    host,
    navigations,
    notices,
    fetches,
    async emit<K extends ExtensionEventType>(type: K, payload: ExtensionEventMap[K]) {
      const frozen = Object.freeze({ ...payload });
      for (const handler of [...(listeners.get(type) ?? [])]) {
        handler(frozen);
      }
    },
    setContext(patch: Partial<ExtensionWorkspaceContext>) {
      currentContext = Object.freeze({ ...currentContext, ...patch });
      return currentContext;
    },
    setFlag(key: string, enabled: boolean) {
      flags.set(key, enabled);
    },
    setModuleActive(id: string, active: boolean) {
      activeModules.set(id, active);
    },
  };
}

/**
 * Builds a React `wrapper` component for `@testing-library/react`'s `render(ui, { wrapper })`.
 */
export function createExtensionTestWrapper(
  controllerOrOptions?: TestExtensionHostController | TestExtensionHostOptions,
): ComponentType<{ children?: ReactNode }> {
  const controller =
    controllerOrOptions && 'host' in controllerOrOptions
      ? controllerOrOptions
      : createTestExtensionHost(controllerOrOptions);
  return function ExtensionTestWrapper({ children }: { children?: ReactNode }) {
    return createElement(
      ExtensionHostProvider,
      { host: controller.host },
      createElement(ExtensionContextProvider, { context: controller.host.context }, children),
    );
  };
}

/**
 * Runs every structural, namespace, and registry-collision check on a `LinearPadPluginPack`,
 * throwing a detailed error if anything violates the Linear Pad extension contract.
 */
export function assertValidPluginPack(
  pack: LinearPadPluginPack,
  options: { reservedLanguages?: readonly string[] } = {},
): LinearPadPluginPack {
  const validation = validatePluginPack(pack);
  if (!validation.ok) {
    throw new Error(
      `Invalid plugin pack "${pack?.id ?? 'unknown'}": ${validation.errors.join('; ')}`,
    );
  }
  const registry = buildPluginRegistry(
    [{ source: `${pack.id}/index.ts`, pack }],
    options.reservedLanguages ?? ['javascript', 'typescript', 'python', 'go', 'java'],
  );
  return registry.packs[0]!;
}
