# LinearBits Plugin SDK

Public SDKs for building course packs and extensions for the LinearBits learning platform.

| Package | Purpose |
| --- | --- |
| [`@linear-pad/plugin-sdk`](packages/plugin-sdk) | Manifests, course authoring, practice checks, review and study-page tooling for external packs |
| [`@linear-anim/runtime`](packages/anim-runtime) | Animation player, board and visualization primitives used by course content |

```bash
npm install @linear-pad/plugin-sdk @linear-anim/runtime react lucide-react
```

## Develop

```bash
npm ci
npm run typecheck
npm test
npm run build
```

## Releasing

Bump the package version, then push a tag named `plugin-sdk-v<version>` or `anim-runtime-v<version>`. The publish workflow runs the checks and publishes that package to npm with provenance.

## License

MIT. See [LICENSE](LICENSE).
