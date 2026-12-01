import type { LanguageAdapterSpec, LinearPadPluginPack } from './types.js';
import { validatePluginPack } from './validators.js';

export interface PluginPackEntry {
  source: string;
  pack: LinearPadPluginPack;
}

/**
 * A module built into the host app, such as Linear Pad's `jobs` or `billing`.
 * Packs may name it in `requires`, no pack may take its ID, and it is active
 * while its host `flag` is on.
 */
export interface HostModuleSpec {
  id: string;
  /** Host flag key that switches the module, read with `isFlagEnabled`. */
  flag: string;
}

export interface ModuleRegistryOptions {
  /** Language IDs the host editor already owns. */
  reservedLanguages?: readonly string[];
  /** Host modules packs may require; `isPackActive` also answers for them. */
  hostModules?: readonly HostModuleSpec[];
}

export function buildPluginRegistry(
  entries: readonly PluginPackEntry[],
  reservedLanguages: readonly string[] = [],
) {
  return buildModuleRegistry(entries, { reservedLanguages });
}

/**
 * `buildPluginRegistry` for a host with built-in modules: packs may name a host
 * module in `requires`, and `isPackActive(id)` reports a host module as active
 * while its flag is on.
 */
export function buildModuleRegistry(
  entries: readonly PluginPackEntry[],
  { reservedLanguages = [], hostModules = [] }: ModuleRegistryOptions = {},
) {
  const packs = new Map<string, LinearPadPluginPack>();
  const languages = new Map<string, LanguageAdapterSpec>();
  const owners = new Map<string, string>();
  const host = new Map<string, HostModuleSpec>();
  for (const module of hostModules) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(module.id) || !module.flag.trim())
      throw new Error(`host module "${module.id}" needs a kebab-case ID and a flag`);
    if (host.has(module.id)) throw new Error(`host module "${module.id}" is declared twice`);
    host.set(module.id, Object.freeze({ ...module }));
  }

  function claim(kind: string, id: string, source: string) {
    const key = `${kind}:${id}`;
    const owner = owners.get(key);
    if (owner !== undefined)
      throw new Error(`${source}: duplicate ${kind} "${id}" (already declared by ${owner})`);
    owners.set(key, source);
  }

  for (const id of new Set(reservedLanguages)) claim('language', id, 'the built-in editor');
  for (const { source, pack } of [...entries].sort((a, b) =>
    a.source.localeCompare(b.source, 'en'),
  )) {
    const validation = validatePluginPack(pack);
    if (!validation.ok) throw new Error(`${source}: ${validation.errors.join('; ')}`);
    if (host.has(pack.id))
      throw new Error(
        `${source}: pack ID "${pack.id}" is reserved by the host's "${pack.id}" module`,
      );
    claim('pack', pack.id, source);
    // A pack owns IDs under ext-<pack-id>-, so "foo" would also own "foo-bar"'s.
    for (const [key, owner] of owners) {
      if (!key.startsWith('pack:')) continue;
      const other = key.slice('pack:'.length);
      if (other !== pack.id && (other.startsWith(`${pack.id}-`) || pack.id.startsWith(`${other}-`)))
        throw new Error(
          `${source}: pack "${pack.id}" overlaps pack "${other}" from ${owner}; one pack ID must not start with the other's ID and a hyphen`,
        );
    }
    const animationIds = new Set((pack.problems ?? []).map(({ meta }) => meta.id));
    for (const problem of pack.problems ?? []) claim('animation', problem.meta.id, source);
    for (const variant of pack.variants ?? []) {
      claim('variant group', variant.problemId, source);
      for (const id of variant.animations) {
        if (!animationIds.has(id))
          throw new Error(
            `${source}: variant "${variant.problemId}" references undeclared animation "${id}"`,
          );
        claim('variant animation', id, source);
      }
    }
    for (const panel of pack.panels ?? []) claim('panel', panel.id, source);
    for (const tab of pack.settingsTabs ?? []) claim('settings tab', tab.id, source);
    for (const flag of pack.featureFlags ?? []) claim('feature flag', flag.key, source);
    for (const module of pack.adminModules ?? []) {
      claim('admin module', module.id, source);
      claim('admin path', module.path, source);
    }
    for (const page of pack.pages ?? []) {
      claim('page', page.id, source);
      claim('page path', page.path, source);
    }
    for (const hook of pack.hooks ?? []) claim('hook', hook.id, source);
    for (const item of pack.navItems ?? []) claim('nav item', item.id, source);
    for (const cmd of pack.commands ?? []) claim('command', cmd.id, source);
    for (const provider of pack.searchProviders ?? [])
      claim('search provider', provider.id, source);
    for (const action of pack.studioActions ?? []) claim('studio action', action.id, source);
    for (const shortcut of pack.shortcuts ?? []) {
      claim('shortcut', shortcut.id, source);
      claim('shortcut keys', shortcut.keys.toLowerCase(), source);
    }
    for (const language of pack.languages ?? []) {
      for (const id of [language.id, ...(language.aliases ?? [])]) {
        claim('language', id, source);
        languages.set(id, language);
      }
    }
    packs.set(pack.id, Object.freeze({ ...pack }));
  }

  const languageList = Object.freeze([
    ...new Map([...languages.values()].map((adapter) => [adapter.id, adapter])).values(),
  ]);
  const ordered = orderByRequires(packs, host, (id) => owners.get(`pack:${id}`) ?? id);

  return {
    /** Every pack, each listed after the packs it `requires`. */
    packs: Object.freeze(ordered),
    languages: languageList,
    getLanguageAdapter(id: string): LanguageAdapterSpec | undefined {
      return languages.get(id.trim().toLowerCase());
    },
    /**
     * True when the pack is installed, its module `flag` (if any) is on, and
     * every pack it requires is active. Contribution-level flags are separate.
     */
    isPackActive(id: string, isFlagEnabled: (key: string) => boolean): boolean {
      return packIsActive(id, packs, host, isFlagEnabled, new Map());
    },
  };
}

function packIsActive(
  id: string,
  packs: ReadonlyMap<string, LinearPadPluginPack>,
  host: ReadonlyMap<string, HostModuleSpec>,
  isFlagEnabled: (key: string) => boolean,
  memo: Map<string, boolean>,
): boolean {
  const cached = memo.get(id);
  if (cached !== undefined) return cached;
  const hostModule = host.get(id);
  if (hostModule) return isFlagEnabled(hostModule.flag);
  const pack = packs.get(id);
  // orderByRequires already rejected cycles, so this recursion terminates.
  const active =
    !!pack &&
    (!pack.flag || isFlagEnabled(pack.flag)) &&
    (pack.requires ?? []).every((required) =>
      packIsActive(required, packs, host, isFlagEnabled, memo),
    );
  memo.set(id, active);
  return active;
}

/**
 * Depth-first topological order; ties keep the existing (source) order. Host
 * modules are always loaded, so a requirement on one needs no place in it.
 */
function orderByRequires(
  packs: ReadonlyMap<string, LinearPadPluginPack>,
  host: ReadonlyMap<string, HostModuleSpec>,
  sourceOf: (id: string) => string,
): LinearPadPluginPack[] {
  const out: LinearPadPluginPack[] = [];
  const state = new Map<string, 'visiting' | 'done'>();
  const visit = (pack: LinearPadPluginPack, path: readonly string[]) => {
    const seen = state.get(pack.id);
    if (seen === 'done') return;
    if (seen === 'visiting') {
      const cycle = [...path.slice(path.indexOf(pack.id)), pack.id].join(' → ');
      throw new Error(`${sourceOf(pack.id)}: pack requires form a cycle (${cycle})`);
    }
    state.set(pack.id, 'visiting');
    for (const required of pack.requires ?? []) {
      if (host.has(required)) continue;
      const dependency = packs.get(required);
      if (!dependency)
        throw new Error(
          `${sourceOf(pack.id)}: pack "${pack.id}" requires "${required}", which is not installed`,
        );
      visit(dependency, [...path, pack.id]);
    }
    state.set(pack.id, 'done');
    out.push(pack);
  };
  for (const pack of packs.values()) visit(pack, []);
  return out;
}
