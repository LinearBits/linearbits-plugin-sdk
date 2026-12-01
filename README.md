# LinearBits Plugin SDK

Public SDKs for building course packs and extensions for the LinearBits learning platform.

| Package | Purpose |
| --- | --- |
| [`@linearbits/plugin-sdk`](packages/plugin-sdk) | Manifests, course authoring, practice checks, review and study-page tooling for external packs |
| [`@linearbits/runtime`](packages/anim-runtime) | Animation player, board and visualization primitives used by course content |

```bash
npm install @linearbits/plugin-sdk @linearbits/runtime react lucide-react
```

## Develop

```bash
npm ci
npm run typecheck
npm test
npm run build
```

## How this repository is maintained

`packages/` is mirrored automatically from the LinearBits platform repository, which is the source of truth. Pull requests and issues are welcome here; accepted package changes are applied upstream and arrive in the next sync, so direct commits to `packages/` are overwritten. The sync rewrites package names and imports to the public `@linearbits` scope. Root files (workflows, this README, the root `package.json`) are maintained here.

## Releasing

Releases are automatic: when a synced package has a version with no matching tag, the sync pushes `plugin-sdk-v<version>` or `anim-runtime-v<version>`, and the publish workflow runs the checks and publishes that package to npm with provenance.

## License

MIT. See [LICENSE](LICENSE).
