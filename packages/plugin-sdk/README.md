# `@linear-pad/plugin-sdk`

Typed extension, UI, testing, and curriculum-authoring SDK for Linear Pad (`HOST_API_VERSION = 1`).

Licensed under **MIT** (`LICENSE`) so community contributors and standalone course-pack authors can build, test, and publish extensions without coupling to Linear Pad internal modules.

## Entrypoints

| Import path | Purpose |
| --- | --- |
| `@linear-pad/plugin-sdk` | `definePluginPack`, contribution builders (`pages`, `navItems`, `commands`, `searchProviders`, `studioActions`, `shortcuts`, `hooks`, `panels`, `settingsTabs`, `adminModules`, `featureFlags`, `languages`, `problems`, `variants`), `useExtensionHost`, `useExtensionContext`, and runtime validators |
| `@linear-pad/plugin-sdk/ui` | Token-bound UI primitives (`ExtCard`, `ExtButton`, `ExtBadge`, `ExtCallout`, `ExtInput`, `ExtTextarea`, `ExtSelect`, `ExtTabs`, `ExtEmptyState`, `ExtStatTile`) |
| `@linear-pad/plugin-sdk/testing` | In-memory host harness (`createTestExtensionHost`, `createExtensionTestWrapper`, `assertValidPluginPack`) |
| `@linear-pad/plugin-sdk/course-authoring` | Structured curriculum, topic, checkpoint, and `PackLessonBook` builders for external course packs |
| `@linear-pad/plugin-sdk/course-practice` | Runnable practice lab and `withCourseLessonStudy` helpers |
| `@linear-pad/plugin-sdk/micro-coding-authoring` | Micro-coding drill authoring utilities |

## Minimal pack example

```ts
import { Compass } from 'lucide-react';
import {
  defineExtensionNavItem,
  defineExtensionPage,
  definePluginPack,
} from '@linear-pad/plugin-sdk';

export default definePluginPack({
  id: 'study-notes',
  apiVersion: 1,
  version: '0.1.0',
  displayName: 'Study Notes',
  pages: [
    defineExtensionPage({
      id: 'ext-study-notes-home',
      path: 'study-notes',
      title: 'Study Notes',
      load: () => import('./HomePage'),
    }),
  ],
  navItems: [
    defineExtensionNavItem({
      id: 'ext-study-notes-nav',
      label: 'Study Notes',
      path: 'study-notes',
      icon: Compass,
    }),
  ],
});
```

## API compatibility lock

Public TypeScript declarations are locked in `api/plugin-sdk.api.d.ts` and verified in CI via `npm run check:plugin-sdk-api`. Additive exports update the lock with `--update`; breaking changes require bumping `HOST_API_VERSION`.

The Linear Pad platform's *Extending Linear Pad* guide (section 6, "Install and author external packs") covers external npm course-pack and extension authoring, isolation rules, and scaffolding commands. Source and releases: <https://github.com/LinearBits/linearbits-plugin-sdk>. In-tree platform modules under `web/src/modules/` use the unified `@linearbits/sdk` contract.
