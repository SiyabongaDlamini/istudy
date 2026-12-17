#!/usr/bin/env node
/**
 * iStudy Cross-Browser Packager (Zero external npm dependencies)
 * Produces:
 *   - dist/chrome/           (Unpacked Chromium extension: Chrome, Edge, Brave, Arc, Opera, Vivaldi)
 *   - dist/firefox/          (Unpacked Firefox extension with sidebar_action)
 *   - dist/istudy-chromium.zip
 *   - dist/istudy-firefox.zip
 *   - docs/app/              (Synced live web preview for GitHub Pages)
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EXT_DIR = path.join(ROOT, "extension");
const DIST_DIR = path.join(ROOT, "dist");
const CHROME_DIR = path.join(DIST_DIR, "chrome");
const FIREFOX_DIR = path.join(DIST_DIR, "firefox");
const DOCS_APP_DIR = path.join(ROOT, "docs", "app");

function cleanDir(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dst, filterFn) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const dstPath = path.join(dst, entry.name);
    if (filterFn && !filterFn(entry.name, srcPath)) continue;
    if (entry.isDirectory()) {
      copyDir(srcPath, dstPath, filterFn);
    } else {
      fs.copyFileSync(srcPath, dstPath);
    }
  }
}

function zipFolder(sourceDir, outZipPath) {
  fs.rmSync(outZipPath, { force: true });
  try {
    execFileSync("zip", ["-r", "-q", outZipPath, "."], { cwd: sourceDir });
  } catch {
    // Fallback to Python's built-in zipfile module
    execFileSync(
      "python3",
      [
        "-c",
        `import os, sys, zipfile
src, out = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, _, files in os.walk(src):
        for f in files:
            full = os.path.join(root, f)
            zf.write(full, os.path.relpath(full, src))`,
        sourceDir,
        outZipPath,
      ],
      { stdio: "inherit" }
    );
  }
}

function validateManifest(dir, label) {
  const manifestPath = path.join(dir, "manifest.json");
  const raw = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  if (raw.manifest_version !== 3) {
    throw new Error(`${label}: expected manifest_version 3`);
  }
  if (!raw.name || raw.name.length > 45) {
    throw new Error(`${label}: manifest name exceeds 45 chars (${raw.name ? raw.name.length : 0})`);
  }
  if (!raw.description || raw.description.length > 132) {
    throw new Error(`${label}: manifest description exceeds 132 chars (${raw.description ? raw.description.length : 0})`);
  }
  const icons = Object.values(raw.icons || {});
  for (const rel of icons) {
    const full = path.join(dir, rel);
    if (!fs.existsSync(full)) {
      throw new Error(`${label}: missing icon ${rel}`);
    }
  }
  console.log(`✓ Validated ${label} manifest (v${raw.version})`);
}

function build() {
  console.log("Building iStudy cross-browser packages...\n");

  // 1. Chromium (Chrome, Edge, Brave, Arc, Opera, Vivaldi)
  cleanDir(CHROME_DIR);
  copyDir(EXT_DIR, CHROME_DIR, (name) => name !== "manifest.firefox.json");
  validateManifest(CHROME_DIR, "Chromium");

  // 2. Firefox (sidebar_action + gecko settings)
  cleanDir(FIREFOX_DIR);
  copyDir(EXT_DIR, FIREFOX_DIR, (name) => name !== "manifest.json" && name !== "manifest.firefox.json");
  fs.copyFileSync(
    path.join(EXT_DIR, "manifest.firefox.json"),
    path.join(FIREFOX_DIR, "manifest.json")
  );
  validateManifest(FIREFOX_DIR, "Firefox");

  // 3. Sync live web preview into docs/app/ for GitHub Pages
  cleanDir(DOCS_APP_DIR);
  copyDir(
    EXT_DIR,
    DOCS_APP_DIR,
    (name) => name !== "manifest.json" && name !== "manifest.firefox.json" && name !== "background.js"
  );
  console.log("✓ Synced live preview to docs/app/");

  // 4. Create distributable zip bundles
  const chromeZip = path.join(DIST_DIR, "istudy-chromium.zip");
  const firefoxZip = path.join(DIST_DIR, "istudy-firefox.zip");
  zipFolder(CHROME_DIR, chromeZip);
  zipFolder(FIREFOX_DIR, firefoxZip);
  console.log(`✓ Packed ${path.relative(ROOT, chromeZip)}`);
  console.log(`✓ Packed ${path.relative(ROOT, firefoxZip)}`);

  console.log("\nBuild complete.");
}

build();
