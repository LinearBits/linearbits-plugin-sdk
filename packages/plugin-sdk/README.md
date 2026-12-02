# `@linearbits/plugin-sdk`

Typed extension, UI, testing, and curriculum-authoring SDK for Linear Pad (`HOST_API_VERSION = 1`).

Licensed under **MIT** (`LICENSE`) so community contributors and standalone course-pack authors can build, test, and publish extensions without coupling to Linear Pad internal modules.

## Entrypoints

| Import path | Purpose |
| --- | --- |
| `@linearbits/plugin-sdk` | `definePluginPack`, contribution builders (`pages`, `navItems`, `commands`, `searchProviders`, `studioActions`, `shortcuts`, `hooks`, `panels`, `settingsTabs`, `adminModules`, `featureFlags`, `languages`, `problems`, `variants`), `useExtensionHost`, `useExtensionContext`, and runtime validators |
| `@linearbits/plugin-sdk/ui` | Token-bound UI primitives (`ExtCard`, `ExtButton`, `ExtBadge`, `ExtCallout`, `ExtInput`, `ExtTextarea`, `ExtSelect`, `ExtTabs`, `ExtEmptyState`, `ExtStatTile`) |
| `@linearbits/plugin-sdk/testing` | In-memory host harness (`createTestExtensionHost`, `createExtensionTestWrapper`, `assertValidPluginPack`) |
| `@linearbits/plugin-sdk/course-authoring` | Structured curriculum, topic, checkpoint, and `PackLessonBook` builders for external course packs |
| `@linearbits/plugin-sdk/course-toolkit` | Typed workbench schema and validator (`defineCourseToolkit`, `validateCourseToolkit`) |
| `@linearbits/plugin-sdk/course-practice` | Runnable practice lab, replay, and `withCourseLessonStudy` helpers |
| `@linearbits/plugin-sdk/micro-coding-authoring` | Micro-coding drill authoring utilities |
| `@linearbits/plugin-sdk/course-pages` | Standalone course review site & study export builders (`prepareCoursePages`, `prepareCoursePackPages`) |
| `@linearbits/plugin-sdk/course-track-review` | JSON-track study suite compiler, review site builder, and CLI runner |
| `@linearbits/plugin-sdk/course-cli` | Terminal study & audit CLI (`runCourseCli`, `runCoursePackCli`) |

## Minimal pack example

```ts
import { Compass } from 'lucide-react';
import {
  defineExtensionNavItem,
  defineExtensionPage,
  definePluginPack,
} from '@linearbits/plugin-sdk';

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
