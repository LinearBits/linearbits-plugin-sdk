import { createElement } from 'react';
import { Compass } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  buildPluginRegistry,
  DEFAULT_EXTENSION_CONTEXT,
  defineExtensionCommand,
  defineExtensionHook,
  defineExtensionNavItem,
  defineExtensionSearchProvider,
  defineExtensionShortcut,
  defineExtensionStudioAction,
  defineLanguageAdapter,
  definePanelExtension,
  definePluginPack,
  defineSettingsTab,
  EXTENSION_EVENT_TYPES,
  useExtensionContext,
  validatePluginPack,
} from './index.js';
import {
  assertValidPluginPack,
  createExtensionTestWrapper,
  createTestExtensionHost,
} from './testing.js';
import {
  ExtBadge,
  ExtButton,
  ExtCallout,
  ExtCard,
  ExtEmptyState,
  ExtInput,
  ExtSelect,
  ExtStatTile,
  ExtTabs,
  ExtTextarea,
} from './ui.js';

describe('@linear-pad/plugin-sdk v2 extensions, UI kit, and testing harness', () => {
  it('validates and registers navItems, commands, searchProviders, studioActions, shortcuts, and rich language adapters', async () => {
    const executeScratch = vi.fn(async ({ code }: { code: string }) => ({
      ok: true,
      stdout: code.toUpperCase(),
      stderr: '',
      exitCode: 0,
      timeMs: 2,
    }));

    const pack = definePluginPack({
      id: 'study-notes',
      apiVersion: 1,
      version: '1.2.0',
      displayName: 'Study Notes',
      description: 'Contextual problem reflections and scratch queries.',
      navItems: [
        defineExtensionNavItem({
          id: 'ext-study-notes-nav',
          label: 'Study Notes',
          description: 'Review your problem takeaways',
          icon: Compass,
          path: 'study-notes',
          section: 'tools',
          order: 20,
          flag: 'ext_study_notes_enabled',
        }),
      ],
      commands: [
        defineExtensionCommand({
          id: 'ext-study-notes-open',
          title: 'Open Study Notes',
          keywords: ['journal', 'notes'],
          path: 'study-notes',
        }),
      ],
      searchProviders: [
        defineExtensionSearchProvider({
          id: 'ext-study-notes-search',
          label: 'Study Notes',
          search: (query) => [
            { id: 'hit-1', title: `Note matching ${query}`, path: 'study-notes/entry-1' },
          ],
        }),
      ],
      studioActions: [
        defineExtensionStudioAction({
          id: 'ext-study-notes-drawer',
          label: 'Notes',
          title: 'Problem Reflection',
          icon: Compass,
          surfaces: ['problem', 'lesson'],
          load: async () => ({ default: () => null }),
        }),
      ],
      shortcuts: [
        defineExtensionShortcut({
          id: 'ext-study-notes-quick',
          keys: 'Alt+Shift+N',
          description: 'Open Study Notes',
          path: 'study-notes',
        }),
      ],
      languages: [
        defineLanguageAdapter({
          id: 'sqlite',
          label: 'SQLite',
          fileExtension: '.sql',
          short: 'SQL',
          subtitle: 'In-memory scratch engine',
          family: 'other',
          tone: 'good',
          lineComment: '--',
          starterTemplate: 'SELECT 1;',
          loadLanguageSupport: async () => ({}),
          executeScratch,
        }),
      ],
      hooks: [
        defineExtensionHook({
          id: 'ext-study-notes-hook',
          flag: 'ext_study_notes_enabled',
          on: { 'problem.solved': () => undefined },
        }),
      ],
      panels: [
        definePanelExtension({
          id: 'ext-study-notes-panel',
          title: 'Study Notes',
          category: 'Practice',
          modes: ['learn'],
          icon: Compass,
          size: { w: 360, estH: 240 },
          tier: 'standard',
          flag: 'ext_study_notes_enabled',
          loadBody: async () => ({ default: () => null }),
        }),
      ],
      settingsTabs: [
        defineSettingsTab({
          id: 'ext-study-notes-settings',
          label: 'Study Notes',
          flag: 'ext_study_notes_enabled',
          load: async () => ({ default: () => null }),
        }),
      ],
    });

    const verified = assertValidPluginPack(pack);
    expect(verified.id).toBe('study-notes');
    const registry = buildPluginRegistry([{ source: 'study-notes', pack }]);
    expect(registry.languages).toHaveLength(1);
    expect(registry.getLanguageAdapter('sqlite')?.short).toBe('SQL');
    const runRes = await registry
      .getLanguageAdapter('sqlite')
      ?.executeScratch?.({ code: 'select 1' });
    expect(runRes?.stdout).toBe('SELECT 1');
    expect(EXTENSION_EVENT_TYPES).toEqual(
      expect.arrayContaining([
        'problem.opened',
        'lesson.completed',
        'language.changed',
        'theme.changed',
        'run.completed',
      ]),
    );
  });

  it('rejects unowned paths, invalid chords, and duplicate shortcut keys across packs', () => {
    const invalid = definePluginPack({
      id: 'acme',
      apiVersion: 1,
      version: '1.0.0',
      navItems: [
        defineExtensionNavItem({
          id: 'ext-acme-escape',
          label: 'Escape',
          icon: Compass,
          path: 'other-pack/page',
        }),
      ],
      commands: [
        defineExtensionCommand({
          id: 'ext-acme-empty',
          title: 'Do nothing',
        }),
      ],
      shortcuts: [
        defineExtensionShortcut({
          id: 'ext-acme-bad-chord',
          keys: 'J',
          description: 'Unmodified key',
          path: 'acme',
        }),
      ],
    });
    const res = validatePluginPack(invalid);
    expect(res.ok).toBe(false);
    expect(res.errors).toEqual(
      expect.arrayContaining([
        'nav item path "other-pack/page" must be "acme" or start with "acme/"',
        'command "ext-acme-empty" requires either path or run()',
        'shortcut "ext-acme-bad-chord" requires a modifier chord such as "Alt+Shift+J"',
      ]),
    );

    const packA = definePluginPack({
      id: 'alpha',
      apiVersion: 1,
      version: '1.0.0',
      shortcuts: [
        defineExtensionShortcut({
          id: 'ext-alpha-go',
          keys: 'Alt+Shift+K',
          description: 'Alpha',
          path: 'alpha',
        }),
      ],
    });
    const packB = definePluginPack({
      id: 'bravo',
      apiVersion: 1,
      version: '1.0.0',
      shortcuts: [
        defineExtensionShortcut({
          id: 'ext-bravo-go',
          keys: 'alt+shift+k',
          description: 'Bravo',
          path: 'bravo',
        }),
      ],
    });
    expect(() =>
      buildPluginRegistry([
        { source: 'alpha', pack: packA },
        { source: 'bravo', pack: packB },
      ]),
    ).toThrow(/duplicate shortcut keys "alt\+shift\+k"/);
  });

  it('drives host storage, events, context, and UI primitives via @linear-pad/plugin-sdk/testing', async () => {
    const ctrl = createTestExtensionHost({
      extensionId: 'study-notes',
      context: { problemId: 'two-sum', language: 'go' },
      flags: { ext_study_notes_enabled: true },
    });

    expect(ctrl.host.context.problemId).toBe('two-sum');
    expect(ctrl.host.context.language).toBe('go');
    expect(ctrl.host.context.theme).toBe(DEFAULT_EXTENSION_CONTEXT.theme);
    expect(ctrl.host.isFlagEnabled('ext_study_notes_enabled')).toBe(true);

    expect(ctrl.host.isModuleActive('crm')).toBe(false);
    ctrl.setModuleActive('crm', true);
    expect(ctrl.host.isModuleActive('crm')).toBe(true);
    expect(
      createTestExtensionHost({ activeModules: { jobs: true } }).host.isModuleActive('jobs'),
    ).toBe(true);

    const opened: string[] = [];
    const off = ctrl.host.on('problem.opened', ({ problemId }) => opened.push(problemId));
    await ctrl.emit('problem.opened', { problemId: 'three-sum', courseId: 'arrays' });
    expect(opened).toEqual(['three-sum']);
    off();

    ctrl.setContext({ problemId: 'three-sum' });
    expect(ctrl.host.context.problemId).toBe('three-sum');

    ctrl.host.navigate('/ext/study-notes');
    ctrl.host.navigate('https://evil.example');
    expect(ctrl.navigations).toEqual(['/ext/study-notes']);

    await ctrl.host.accountStorage.set('draft', { body: 'Invariant check' });
    expect(await ctrl.host.accountStorage.get('draft')).toEqual({ body: 'Invariant check' });
    await expect(ctrl.host.fetch('/api/admin/users')).rejects.toThrow(/only reaches/);
    await ctrl.host.fetch('/api/ext/study-notes/health');
    expect(ctrl.fetches).toHaveLength(1);

    const Wrapper = createExtensionTestWrapper(ctrl);
    expect(typeof Wrapper).toBe('function');
    expect(typeof useExtensionContext).toBe('function');

    // Verify UI kit primitives construct cleanly without DOM/core dependencies
    expect(createElement(ExtCard, { title: 'Title', eyebrow: 'Pack' }, 'Body')).toBeTruthy();
    expect(createElement(ExtButton, { variant: 'primary', icon: Compass }, 'Save')).toBeTruthy();
    expect(createElement(ExtBadge, { tone: 'accent' }, 'v2')).toBeTruthy();
    expect(createElement(ExtCallout, { tone: 'warn', title: 'Heads up' }, 'Check')).toBeTruthy();
    expect(createElement(ExtInput, { label: 'Title', id: 't' })).toBeTruthy();
    expect(createElement(ExtTextarea, { label: 'Notes', id: 'n' })).toBeTruthy();
    expect(
      createElement(ExtSelect, {
        label: 'Mode',
        id: 'm',
        options: [{ value: 'a', label: 'Alpha' }],
      }),
    ).toBeTruthy();
    expect(
      createElement(ExtTabs, {
        tabs: [{ id: 'a', label: 'All', badge: 2 }],
        activeId: 'a',
        onChange: () => undefined,
      }),
    ).toBeTruthy();
    expect(createElement(ExtEmptyState, { icon: Compass, title: 'Empty' })).toBeTruthy();
    expect(createElement(ExtStatTile, { label: 'Solved', value: 12 })).toBeTruthy();
  });
});
