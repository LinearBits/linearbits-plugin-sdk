# LinearBits Runtime

The public animation runtime used by LinearBits course content.

| Package | Purpose |
| --- | --- |
| [`@linearbits/runtime`](packages/anim-runtime) | Animation player, board and visualization primitives used by course content |

```bash
npm install @linearbits/runtime react react-dom lucide-react
```

`@linearbits/plugin-sdk` is retired. Its pack contract and course tooling merged into the LinearBits platform's internal `@linearbits/sdk`, and it is no longer published from this repository.

## Develop

```bash
npm ci
npm run typecheck
npm test
npm run build
```

## How this repository is maintained

`packages/` is mirrored automatically from the LinearBits platform repository, which is the source of truth. Pull requests and issues are welcome here; accepted package changes are applied upstream and arrive in the next sync, so direct commits to `packages/` are overwritten. The sync rewrites the package name and imports to the public `@linearbits` scope. Root files (workflows, this README, the root `package.json`) are maintained here.

## Releasing

Source changes sync from the platform repository's `main` branch without publishing to npm. To release, manually run its **Public runtime sync** workflow and select `anim-runtime` for `publish`. After verification, it pushes the `anim-runtime-v<version>` tag if that tag does not exist; this repository's **Publish** workflow then checks the tagged version and publishes to npm with provenance. Select `source-only` for a manual sync without publication.

The runtime sync uses this repository's `main` branch. Merge the runtime-only workspace metadata here before syncing the platform changes that retire the pack SDK.

## License

MIT. See [LICENSE](LICENSE).
