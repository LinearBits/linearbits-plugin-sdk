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

Source changes sync from the platform repository's `main` branch without publishing to npm. To release, manually run its **Public SDK sync** workflow and select `plugin-sdk` or `anim-runtime` for `publish`. After verification, it pushes the package's `plugin-sdk-v<version>` or `anim-runtime-v<version>` tag if that tag does not exist; this repository's **Publish** workflow then checks the tagged version and publishes to npm with provenance. Select `source-only` for a manual sync without publication.

## License

MIT. See [LICENSE](LICENSE).
