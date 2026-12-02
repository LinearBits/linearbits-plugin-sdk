# Contributing to LinearBits Plugin SDK

Thank you for helping improve `@linearbits/plugin-sdk` and `@linearbits/runtime`.

## How changes land

`packages/` is mirrored from the main LinearBits platform repository. Pull requests and issues are welcome here; accepted package changes are applied upstream and arrive in the next sync (which also rewrites internal package names to the `@linearbits` scope). Changes to root files (workflows, documentation, and the workspace `package.json`) live directly in this repository.

## Propose a change

1. Fork the repository and branch from `main`.
2. Install Node.js `24.19.0` (see `.nvmrc`) and run `npm ci`.
3. Make focused, clean edits with tests covering any changed behavior.
4. Verify everything passes cleanly:

```bash
npm run typecheck
npm test
npm run build
```

5. Open a pull request describing what changed, why, and how it was tested.

## License of contributions

By submitting a contribution, you agree that it is licensed under the [MIT License](LICENSE).

## Conduct and security

Everyone participating follows the [Code of Conduct](CODE_OF_CONDUCT.md). Report security vulnerabilities privately via [SECURITY.md](SECURITY.md).
