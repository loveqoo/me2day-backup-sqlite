# me2day-backup-sqlite

Node.js requirements below are declared by the locked dependencies; they are not a tested compatibility matrix:

- Runtime: `domutils@4.1.2` requires Node.js `>=20.19.0`. `cheerio@1.2.0` requires `>=20.18.1`, and `sqlite3@6.0.1` requires `>=20.17.0`.
- Native installation/build: `tar@8.2.1` declares Node.js `>=22`; optional `node-gyp@12.4.0` and its tooling require `^20.17.0 || >=22.9.0`.
- Development/tests: `mocha@12.0.3` requires `^20.19.0 || >=22.12.0`. `npm start` runs TypeScript before starting the app, so it also needs the development dependencies installed.

Validated on macOS arm64 with Node.js 24.21.0 and npm 12.2.3 only. TypeScript 5.9.3 is a verified compatible compiler version, not a demonstrated minimum requirement.

```sh
npm ci
npm test
npx tsc --noEmit
npx tsc
npm audit
```

Tests use synthetic HTML and an in-memory SQLite database. Cheerio 1.2.0 adds encoding/stream-loading dependencies and makes Undici a required runtime dependency (previously optional through node-gyp). The converter continues to use local HTML with `cheerio.load`; it does not use Cheerio's URL-loading API.

## Dependency security overrides

`package.json` pins patched transitive dependencies with `overrides`:

- Cheerio stack: `domutils@4.1.2`, `domhandler@6.0.1`, `domelementtype@3.0.0`, `dom-serializer@3.2.0`, `parse5@8.1.1`, `parse5-htmlparser2-tree-adapter@8.0.2`, `parse5-parser-stream@8.1.1`, `css-select@6.0.0`, `css-what@8.1.0`
- SQLite toolchain: `tar@8.2.1`, `semver@7.8.6`, and `node-gyp` -> `undici@6.29.2`
- Mocha toolchain: `glob@14.0.6`, `minimatch@11.0.27`, `serialize-javascript@7.1.6`

`domutils@4.1.2` dropped the deprecated `domhandler` type-guard re-exports (`isTag`, `isText`, and others) that `cheerio-select` and `css-select` still call. The `postinstall` script `scripts/patch-domutils.cjs` restores those exports after installation; keep it in place when updating dependencies. `npm audit` should report no vulnerabilities.

`allowScripts.sqlite3@6.0.1` lets npm 12+ run sqlite3's native install script during `npm ci`.
