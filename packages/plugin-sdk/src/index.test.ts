import { describe, expect, it, vi } from 'vitest';
import {
  buildPluginRegistry,
  defineExtensionHook,
  defineExtensionPage,
  EXTENSION_EVENT_TYPES,
  HOST_API_VERSION,
  SUPPORTED_API_VERSIONS,
  defineLanguageAdapter,
  definePluginPack,
  defineProblemAnimation,
  defineProblemVariant,
  defineSettingsTab,
  validatePluginPack,
  type LinearPadPluginPack,
} from './index.js';

function pack(id: string, sections: Partial<LinearPadPluginPack> = {}): LinearPadPluginPack {
  return definePluginPack({ id, apiVersion: 1, version: '1.0.0', ...sections });
}

describe('@linearbits/plugin-sdk', () => {
  it('accepts a namespaced pack and leaves its animation and UI loaders idle', () => {
    const load = vi.fn(async () => {
      throw new Error('Only consumers load this animation');
    });
    const loadTab = vi.fn(async () => ({ default: () => null }));
    const head = 'ext-acme-tree-search';
    const alternative = `${head}--binary`;
    const meta = {
      id: head,
      title: 'Tree Search',
      summary: 'Locate a node by key',
      difficulty: 'Easy',
      tags: ['trees'],
    } as const;
    const kit = pack('acme', {
      problems: [
        defineProblemAnimation({ meta, load }),
        defineProblemAnimation({ meta: { ...meta, id: alternative }, load }),
      ],
      variants: [defineProblemVariant({ problemId: head, animations: [head, alternative] })],
      settingsTabs: [defineSettingsTab({ id: 'ext-acme-settings', label: 'Acme', load: loadTab })],
      languages: [
        defineLanguageAdapter({
          id: 'zig',
          label: 'Zig',
          fileExtension: '.zig',
          aliases: ['ziglang'],
        }),
      ],
    });

    const registry = buildPluginRegistry([{ source: 'acme.ts', pack: kit }]);
    expect(registry.packs.map((entry) => entry.id)).toEqual(['acme']);
    expect(registry.getLanguageAdapter(' ZiGLang ')?.id).toBe('zig');
    expect(load).not.toHaveBeenCalled();
    expect(loadTab).not.toHaveBeenCalled();
  });

  it('rejects unsupported versions, malformed metadata, and unowned IDs', () => {
    expect(
      validatePluginPack({
        apiVersion: 2,
        id: 'bad_pack',
        version: 'latest',
        panels: 'bad',
      } as unknown as LinearPadPluginPack).errors,
    ).toEqual([
      'plugin pack ID "bad_pack" must be lowercase kebab-case',
      'plugin pack "bad_pack" targets apiVersion 2, but this Linear Pad supports 1',
      'plugin pack "bad_pack" must use a semantic version',
      'panels must be an array',
    ]);
    const errors = validatePluginPack(
      pack('acme', {
        settingsTabs: [
          { id: 'appearance', label: 'Theme', load: async () => ({ default: () => null }) },
        ],
      }),
    ).errors;
    expect(errors).toEqual(['"appearance" must start with "ext-acme-"']);
    expect(validatePluginPack(pack('acme', { trackSection: 'Mathematics' })).ok).toBe(true);
    expect(validatePluginPack(pack('acme', { trackSection: ' ' })).errors).toEqual([
      'plugin pack "acme" trackSection must be 1-40 characters',
    ]);
  });

  it('rejects pack IDs whose ext- namespaces overlap', () => {
    expect(() =>
      buildPluginRegistry([
        { source: 'a.ts', pack: pack('foo') },
        { source: 'b.ts', pack: pack('foo-bar') },
      ]),
    ).toThrow(/overlaps pack "foo"/);
    expect(() =>
      buildPluginRegistry([
        { source: 'a.ts', pack: pack('foo') },
        { source: 'b.ts', pack: pack('foobar') },
      ]),
    ).not.toThrow();
  });

  it('rejects references to undeclared animations and duplicate pack IDs', () => {
    const absent = pack('acme', {
      variants: [{ problemId: 'ext-acme-search', animations: ['ext-acme-search'] }],
    });
    expect(() => buildPluginRegistry([{ source: 'acme.ts', pack: absent }])).toThrow(
      /undeclared animation/,
    );
    expect(() =>
      buildPluginRegistry([
        { source: 'second.ts', pack: pack('acme') },
        { source: 'first.ts', pack: pack('acme') },
      ]),
    ).toThrow(/second\.ts: duplicate pack "acme".*first\.ts/);
  });

  it('rejects overlapping language IDs and aliases without changing another registry', () => {
    const zig = defineLanguageAdapter({
      id: 'zig',
      label: 'Zig',
      fileExtension: '.zig',
      aliases: ['ziglang'],
    });
    const base = { source: 'acme.ts', pack: pack('acme', { languages: [zig] }) };
    const registry = buildPluginRegistry([base]);
    const duplicate = {
      source: 'beta.ts',
      pack: pack('beta', { languages: [{ ...zig, id: 'ziglang', aliases: [] }] }),
    };
    expect(() => buildPluginRegistry([base, duplicate])).toThrow(/duplicate language "ziglang"/);
    expect(() => buildPluginRegistry([base], ['ziglang'])).toThrow(/built-in editor/);
    expect(registry.getLanguageAdapter('ziglang')).toEqual(zig);
    expect(validatePluginPack(pack('beta', { languages: [{ ...zig, aliases: ['py'] }] })).ok).toBe(
      false,
    );
  });

  it('accepts namespaced pages and hooks and keeps their loaders idle', () => {
    const load = vi.fn(async () => ({ default: () => null }));
    const solved = vi.fn();
    const kit = pack('acme', {
      pages: [
        defineExtensionPage({ id: 'ext-acme-home', path: 'acme', title: 'Acme', load }),
        defineExtensionPage({
          id: 'ext-acme-stats',
          path: 'acme/stats',
          title: 'Stats',
          access: 'signed-in',
          flag: 'ext_acme_stats',
          load,
        }),
      ],
      hooks: [defineExtensionHook({ id: 'ext-acme-solved', on: { 'problem.solved': solved } })],
    });
    expect(validatePluginPack(kit)).toEqual({ ok: true, errors: [] });
    expect(buildPluginRegistry([{ source: 'acme.ts', pack: kit }]).packs[0]?.pages).toHaveLength(2);
    expect(load).not.toHaveBeenCalled();
    expect(solved).not.toHaveBeenCalled();
    expect(SUPPORTED_API_VERSIONS).toContain(HOST_API_VERSION);
    expect(EXTENSION_EVENT_TYPES).toContain('problem.solved');
  });

  it('rejects pages outside the pack URL namespace and hooks for unknown events', () => {
    const load = async () => ({ default: () => null });
    const errors = validatePluginPack(
      pack('acme', {
        pages: [
          { id: 'ext-acme-learn', path: 'learn', title: 'Learn', load },
          { id: 'ext-acme-bad', path: 'Acme/../admin', title: 'Bad', load },
        ],
        hooks: [
          { id: 'ext-acme-noop', on: {} },
          {
            id: 'ext-acme-typo',
            on: { 'problem.solve': () => undefined } as never,
          },
        ],
      }),
    ).errors;
    expect(errors).toEqual([
      'extension page "ext-acme-bad" requires a lowercase path such as "acme" or "acme/stats"',
      'extension hook "ext-acme-noop" must handle at least one event',
      'extension hook "ext-acme-typo" handles unknown event "problem.solve"',
    ]);
    expect(
      validatePluginPack(
        pack('acme', { pages: [{ id: 'ext-acme-learn', path: 'learn', title: 'Learn', load }] }),
      ).errors,
    ).toEqual(['page path "learn" must be "acme" or start with "acme/"']);
  });

  it('rejects one pack declaring the same page path twice', () => {
    const load = async () => ({ default: () => null });
    const page = { id: 'ext-acme-home', path: 'acme', title: 'Acme', load };
    expect(() =>
      buildPluginRegistry([
        { source: 'a.ts', pack: pack('acme', { pages: [page, { ...page, id: 'ext-acme-copy' }] }) },
      ]),
    ).toThrow(/duplicate page path "acme"/);
  });
});
