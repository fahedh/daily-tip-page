import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const upload = JSON.parse(readFileSync(join(root, "publish-upload.json"), "utf8"));

// Top-level folders that are never site files. Folders with these names deeper
// in the tree (for example src/projects/) still count as source.
const excludedTopFolders = new Set([
  "state", "projects", "backups", "docs", "scripts", "tests", "test",
  "node_modules", "coverage", "logs"
]);

const excludedNames = new Set([
  "package.json", "package-lock.json", "npm-shrinkwrap.json", "yarn.lock",
  "pnpm-lock.yaml", "bun.lockb", "publish-upload.json", "publish-pages.mjs"
]);

function isExcluded(path) {
  const parts = path.split("/");
  const name = parts[parts.length - 1];
  const lower = name.toLowerCase();
  if (excludedTopFolders.has(parts[0])) return true;
  if (parts.some((part) => part === "node_modules" || part === "coverage")) return true;
  // Only the public .nojekyll file and the .well-known folder may be dotfiles.
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part.startsWith(".")) continue;
    if (part === ".well-known" && i < parts.length - 1) continue;
    if (part === ".nojekyll" && i === parts.length - 1) continue;
    return true;
  }
  if (excludedNames.has(lower)) return true;
  if (/^publish[-_.]/.test(lower)) return true;
  if (/^(readme|license|licence)(\.|$)/.test(lower)) return true;
  if (/\.(md|markdown|log|db|sqlite|sqlite3|pem|key|crt|cer|p12|pfx|bak|orig)$/.test(lower)) return true;
  if (/[.-](test|spec)\.[^.]+$/.test(lower)) return true;
  if (/(secret|token|password|passwd|credential|private[-_.]?key)/.test(lower)) return true;
  if (lower.endsWith("~") || lower.endsWith(".lock")) return true;
  return false;
}

test("publish-upload: target is the saved GitHub Pages destination", () => {
  assert.deepEqual(upload, {
    version: 1,
    target: {
      account: "fahedh",
      project: "daily-tip-page",
      service: "gh-pages",
      environment: "github-pages"
    },
    files: upload.files
  });
});

test("publish-upload: files list is sorted, exact and holds only public site files", () => {
  const files = upload.files;
  assert.ok(Array.isArray(files) && files.length > 0, "files is a non-empty list");
  assert.deepEqual(files, [...files].sort(), "files are sorted");
  assert.equal(new Set(files).size, files.length, "files are unique");

  for (const file of files) {
    assert.ok(!file.startsWith("/") && !file.includes("\\") && !file.split("/").includes(".."),
      `${file} is a plain repository-relative name`);
    assert.ok(existsSync(join(root, file)) && statSync(join(root, file)).isFile(), `${file} exists`);
    assert.ok(!isExcluded(file), `${file} is allowed to be published`);
  }

  const committed = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" })
    .split("\0")
    .filter(Boolean);
  const expected = committed.filter((path) => !isExcluded(path)).sort();
  assert.deepEqual(files, expected, "files match every committed site file");
});

test("publish-upload: every local file the page loads is in the upload list", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  const refs = [...html.matchAll(/\b(?:src|href)="([^"#]+)"/g)].map((match) => match[1]);
  assert.ok(refs.length > 0);
  for (const ref of refs) {
    assert.ok(upload.files.includes(ref), `${ref} is uploaded`);
  }
});
