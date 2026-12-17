# Contributing to iStudy

Thank you for contributing to iStudy! We keep the codebase zero-dependency, fast, privacy-first, and easy to audit.

## Core Principles

- **100% Local-First**: Never add telemetry, analytics, remote trackers, or mandatory accounts.
- **Minimal Permissions**: Keep browser permissions strictly limited to `storage` and `sidePanel` / `sidebar_action`.
- **Zero Build Dependencies**: Pure HTML, CSS, and vanilla JavaScript so anyone can inspect and load `extension/` directly.
- **Pure White & Pure Black Design**: Preserve crisp contrast in both light and dark modes from `280px` narrow panels to wide viewports.

## Development Workflow

1. Edit source files in `extension/` or website files in `docs/`.
2. Run `/usr/local/bin/node scripts/build.mjs` (or `node scripts/build.mjs`) to validate manifests, build `dist/chrome` & `dist/firefox`, and sync `docs/app/`.
3. Test in Chrome (`chrome://extensions` → Load unpacked `extension/`) and Firefox (`about:debugging` → `dist/firefox/manifest.json`).
4. Open a pull request with a clear summary of your changes.
